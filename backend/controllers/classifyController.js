import { insertClassification } from '../database/db.js';
import {
  ALLOWED_MIME_TYPES,
  hasValidImageSignature,
  UploadValidationError,
} from '../middleware/upload.js';
import { classifyFruitWithGemini } from '../services/geminiService.js';

export async function classifyFruit(req, res, next) {
  try {
    if (!req.file) {
      throw new UploadValidationError(
        'No image file was provided. Please upload or capture a JPEG, PNG, or WebP image.',
        'MISSING_IMAGE'
      );
    }

    const { mimetype, buffer, size } = req.file;

    if (!ALLOWED_MIME_TYPES.has(mimetype)) {
      throw new UploadValidationError(
        'Unsupported image MIME type. Allowed formats: JPEG, PNG, WebP.',
        'UNSUPPORTED_MEDIA_TYPE'
      );
    }

    if (!buffer || size === 0) {
      throw new UploadValidationError('Uploaded image file is empty.', 'EMPTY_IMAGE');
    }

    if (!hasValidImageSignature(buffer, mimetype)) {
      throw new UploadValidationError(
        'File contents do not match a valid JPEG, PNG, or WebP image.',
        'CORRUPTED_IMAGE'
      );
    }

    const aiResult = await classifyFruitWithGemini({
      buffer,
      mimeType: mimetype,
    });

    if (!aiResult.isFruit) {
      return res.status(200).json({
        success: true,
        data: {
          id: null,
          isFruit: false,
          fruitName: null,
          category: null,
          description: aiResult.description,
          characteristics: [],
          nutrition: { calories: null, vitamins: [] },
          commonUses: [],
          healthInfo: null,
          confidence: null,
          modelUsed: aiResult.modelUsed,
          createdAt: new Date().toISOString(),
        },
      });
    }

    const saved = insertClassification({
      fruitName: aiResult.fruitName,
      category: aiResult.category,
      description: aiResult.description,
      characteristics: aiResult.characteristics,
      nutrition: aiResult.nutrition,
      commonUses: aiResult.commonUses,
      healthInfo: aiResult.healthInfo,
      confidence: aiResult.confidence,
    });

    return res.status(200).json({
      success: true,
      data: {
        ...saved,
        isFruit: true,
        modelUsed: aiResult.modelUsed,
      },
    });
  } catch (error) {
    return next(error);
  }
}
