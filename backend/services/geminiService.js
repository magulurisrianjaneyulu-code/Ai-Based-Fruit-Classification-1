const GEMINI_API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';

export class GeminiServiceError extends Error {
  constructor(message, { status = 502, code = 'GEMINI_ERROR' } = {}) {
    super(message);
    this.name = 'GeminiServiceError';
    this.status = status;
    this.code = code;
  }
}

export function isGeminiConfigured() {
  const key = process.env.GEMINI_API_KEY?.trim();
  return Boolean(key && key !== 'YOUR_API_KEY' && key.length > 10);
}

export function getConfiguredModel() {
  return process.env.GEMINI_MODEL?.trim() || 'gemini-3.5-flash-lite';
}

function buildClassificationPrompt() {
  return `You are an expert botanical and computer vision assistant for a fruit classification web application.
Analyze the provided image carefully and respond ONLY with a single valid JSON object (no markdown fences, no commentary).

Rules:
1. Determine whether the image clearly depicts a fruit (whole, sliced, or a clear bunch/serving of a single recognizable fruit).
2. If the image does NOT depict a fruit (e.g., an object, animal, person, landscape, text, empty scene, or non-fruit food) OR if the image is too blurry, dark, or ambiguous to reliably identify a fruit:
   - Set "isFruit": false
   - Set "fruitName": null
   - Set "category": null
   - Explain clearly and concisely in "description" what is visible or why a fruit could not be reliably identified.
   - Set "characteristics": [], "nutrition": { "calories": null, "vitamins": [] }, "commonUses": [], "healthInfo": null, "confidence": null.
   - NEVER guess or hallucinate a fruit when the image is unclear or not a fruit.
3. If the image clearly shows a recognizable fruit:
   - Set "isFruit": true
   - Set "fruitName": concise common name (e.g., "Apple", "Banana", "Mango", "Orange", "Grapes", "Pineapple", "Strawberry", "Watermelon", etc.)
   - Set "category": botanical/culinary fruit category (e.g., "Pome Fruit", "Berry", "Citrus Fruit", "Tropical Stone Fruit", "Aggregate Accessory Fruit")
   - Set "description": 2-3 informative sentences describing the fruit and visible state in the image.
   - Set "characteristics": array of 3-5 concise visual/botanical traits observed or characteristic of this fruit.
   - Set "nutrition": { "calories": "Approximate range per 100g (e.g. ~52 kcal per 100g, approximate)", "vitamins": ["Vitamin C", ...] }
   - Set "commonUses": array of 3-5 culinary/common uses.
   - Set "healthInfo": 1-2 sentences on general nutritional benefits (strictly informational, non-medical).
   - Set "confidence": null (do not invent or fabricate a numerical confidence score).

Required JSON schema:
{
  "isFruit": boolean,
  "fruitName": string | null,
  "category": string | null,
  "description": string,
  "characteristics": string[],
  "nutrition": {
    "calories": string | null,
    "vitamins": string[]
  },
  "commonUses": string[],
  "healthInfo": string | null,
  "confidence": number | null
}`;
}

function sanitizeString(value, maxLen = 600) {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u0000-\u001F\u007F]/g, ' ').trim().slice(0, maxLen);
}

function sanitizeStringArray(arr, maxItems = 8, maxLen = 120) {
  if (!Array.isArray(arr)) return [];
  return arr
    .map((item) => sanitizeString(String(item ?? ''), maxLen))
    .filter(Boolean)
    .slice(0, maxItems);
}

function extractJsonFromText(rawText) {
  if (!rawText || typeof rawText !== 'string') {
    throw new GeminiServiceError('AI model returned an empty response.', {
      status: 502,
      code: 'GEMINI_EMPTY_RESPONSE',
    });
  }

  const trimmed = rawText.trim();
  const fencedMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  const candidate = fencedMatch ? fencedMatch[1].trim() : trimmed;

  try {
    return JSON.parse(candidate);
  } catch {
    const startIdx = candidate.indexOf('{');
    const endIdx = candidate.lastIndexOf('}');
    if (startIdx !== -1 && endIdx > startIdx) {
      try {
        return JSON.parse(candidate.slice(startIdx, endIdx + 1));
      } catch {
        // fall through
      }
    }
    throw new GeminiServiceError('Unable to parse structured classification data from AI response.', {
      status: 502,
      code: 'GEMINI_INVALID_JSON',
    });
  }
}

function validateAndNormalizeResult(parsed) {
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new GeminiServiceError('AI response did not match expected structure.', {
      status: 502,
      code: 'GEMINI_SCHEMA_ERROR',
    });
  }

  const isFruit = Boolean(parsed.isFruit);
  const fruitName = isFruit ? sanitizeString(parsed.fruitName, 80) : null;

  if (isFruit && !fruitName) {
    return {
      isFruit: false,
      fruitName: null,
      category: null,
      description:
        sanitizeString(parsed.description, 600) ||
        'The image could not be reliably matched to a specific fruit.',
      characteristics: [],
      nutrition: { calories: null, vitamins: [] },
      commonUses: [],
      healthInfo: null,
      confidence: null,
    };
  }

  const rawConfidence = parsed.confidence;
  const confidence =
    typeof rawConfidence === 'number' &&
    Number.isFinite(rawConfidence) &&
    rawConfidence >= 0 &&
    rawConfidence <= 1
      ? Number(rawConfidence.toFixed(3))
      : null;

  return {
    isFruit,
    fruitName,
    category: isFruit ? sanitizeString(parsed.category, 80) || 'Fruit' : null,
    description:
      sanitizeString(parsed.description, 800) ||
      (isFruit
        ? `${fruitName} identified from the uploaded image.`
        : 'No recognizable fruit was detected in the uploaded image.'),
    characteristics: isFruit ? sanitizeStringArray(parsed.characteristics, 8, 100) : [],
    nutrition: isFruit
      ? {
          calories: sanitizeString(parsed.nutrition?.calories, 120) || 'Approximate values vary by cultivar',
          vitamins: sanitizeStringArray(parsed.nutrition?.vitamins, 10, 60),
        }
      : { calories: null, vitamins: [] },
    commonUses: isFruit ? sanitizeStringArray(parsed.commonUses, 8, 80) : [],
    healthInfo: isFruit ? sanitizeString(parsed.healthInfo, 500) || null : null,
    confidence,
  };
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isRetryableStatus(status) {
  return status === 429 || status === 500 || status === 502 || status === 503 || status === 504;
}

/**
 * Calls the Google Gemini multimodal API to classify an uploaded fruit image.
 */
export async function classifyFruitWithGemini({ buffer, mimeType }) {
  if (!isGeminiConfigured()) {
    throw new GeminiServiceError(
      'Google Gemini API key is not configured on the server. Add GEMINI_API_KEY in backend/.env (localhost) or Vercel Environment Variables.',
      { status: 503, code: 'GEMINI_NOT_CONFIGURED' }
    );
  }

  const apiKey = process.env.GEMINI_API_KEY.trim();
  const model = getConfiguredModel();
  const timeoutMs = Math.max(5000, Number(process.env.GEMINI_TIMEOUT_MS) || 30000);
  const maxRetries = Math.min(5, Math.max(0, Number(process.env.GEMINI_MAX_RETRIES) || 3));

  const endpoint = `${GEMINI_API_BASE}/${encodeURIComponent(model)}:generateContent`;
  const payload = {
    contents: [
      {
        parts: [
          { text: buildClassificationPrompt() },
          {
            inline_data: {
              mime_type: mimeType,
              data: buffer.toString('base64'),
            },
          },
        ],
      },
    ],
    generationConfig: {
      temperature: 0.2,
      responseMimeType: 'application/json',
    },
  };

  let lastError = null;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      clearTimeout(timer);

      if (!response.ok) {
        let remoteCode = response.status;
        if (isRetryableStatus(remoteCode) && attempt < maxRetries) {
          const backoffMs = Math.min(8000, 1000 * 2 ** attempt) + Math.floor(Math.random() * 250);
          await sleep(backoffMs);
          continue;
        }

        if (remoteCode === 400) {
          throw new GeminiServiceError(
            'The AI service could not process this image or model configuration. Check GEMINI_MODEL and image validity.',
            { status: 400, code: 'GEMINI_BAD_REQUEST' }
          );
        }
        if (remoteCode === 401 || remoteCode === 403) {
          throw new GeminiServiceError(
            'Google Gemini API authentication failed. Please verify GEMINI_API_KEY on the server.',
            { status: 502, code: 'GEMINI_AUTH_FAILED' }
          );
        }
        if (remoteCode === 404) {
          throw new GeminiServiceError(
            `Configured Gemini model "${model}" was not found. Update GEMINI_MODEL in server environment variables.`,
            { status: 502, code: 'GEMINI_MODEL_NOT_FOUND' }
          );
        }
        if (remoteCode === 429) {
          throw new GeminiServiceError(
            'Gemini API rate limit reached after retries. Please wait a moment and try again.',
            { status: 429, code: 'GEMINI_RATE_LIMITED' }
          );
        }

        throw new GeminiServiceError(
          'Google Gemini service is temporarily unavailable. Please try again shortly.',
          { status: 503, code: 'GEMINI_UNAVAILABLE' }
        );
      }

      const data = await response.json();
      const candidateText = data?.candidates?.[0]?.content?.parts
        ?.map((part) => part?.text || '')
        .join('')
        .trim();

      if (!candidateText) {
        const blockReason = data?.promptFeedback?.blockReason;
        if (blockReason) {
          throw new GeminiServiceError(
            'The image could not be analyzed due to AI content safety filtering.',
            { status: 422, code: 'GEMINI_BLOCKED' }
          );
        }
        throw new GeminiServiceError('AI service returned no classification output.', {
          status: 502,
          code: 'GEMINI_EMPTY_RESPONSE',
        });
      }

      const parsed = extractJsonFromText(candidateText);
      const normalized = validateAndNormalizeResult(parsed);
      return {
        ...normalized,
        modelUsed: model,
      };
    } catch (error) {
      clearTimeout(timer);

      if (error instanceof GeminiServiceError) {
        throw error;
      }

      lastError = error;

      const isAbort = error?.name === 'AbortError';
      if (attempt < maxRetries) {
        const backoffMs = Math.min(8000, 1000 * 2 ** attempt) + Math.floor(Math.random() * 250);
        await sleep(backoffMs);
        continue;
      }

      if (isAbort) {
        throw new GeminiServiceError(
          'AI classification request timed out. Please try again with a clear, smaller image.',
          { status: 504, code: 'GEMINI_TIMEOUT' }
        );
      }

      throw new GeminiServiceError(
        'Unable to reach Google Gemini API. Check network connectivity and server configuration.',
        { status: 503, code: 'GEMINI_NETWORK_ERROR' }
      );
    }
  }

  throw lastError || new GeminiServiceError('AI classification failed.', { status: 502 });
}
