export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const MAX_INPUT_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB user input limit
// Keep upload payloads well below Vercel's 4.5 MB serverless request body cap.
export const TARGET_UPLOAD_MAX_BYTES = 3 * 1024 * 1024;
const MAX_DIMENSION_PX = 1920;

const EXTENSION_MIME_MAP = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
};

/**
 * Resolves a canonical MIME type for uploaded files, handling mobile browsers
 * that report `image/jpg` or an empty `file.type`.
 */
export function resolveImageMimeType(file) {
  if (!file) return '';
  const rawType = (file.type || '').toLowerCase().trim();
  if (rawType === 'image/jpg') return 'image/jpeg';
  if (ALLOWED_IMAGE_TYPES.includes(rawType)) return rawType;

  const name = (file.name || '').toLowerCase();
  const dotIdx = name.lastIndexOf('.');
  if (dotIdx !== -1) {
    const ext = name.slice(dotIdx);
    if (EXTENSION_MIME_MAP[ext]) {
      return EXTENSION_MIME_MAP[ext];
    }
  }
  return rawType;
}

function loadImageElement(file) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Could not decode the selected image file.'));
    };
    img.src = objectUrl;
  });
}

function canvasToBlob(canvas, type, quality) {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), type, quality);
  });
}

/**
 * Validates an uploaded/captured image and downscales/compresses oversized
 * mobile camera photos so they upload quickly and stay within Vercel limits.
 */
export async function prepareFruitImageFile(file) {
  if (!file) {
    throw new Error('No image file was provided.');
  }

  const mimeType = resolveImageMimeType(file);
  if (!ALLOWED_IMAGE_TYPES.includes(mimeType)) {
    throw new Error(
      `Unsupported file type "${file.type || 'unknown'}". Please select a JPEG, PNG, or WebP image.`
    );
  }

  if (file.size === 0) {
    throw new Error('The selected image file is empty.');
  }

  if (file.size > MAX_INPUT_SIZE_BYTES) {
    const sizeMb = (file.size / (1024 * 1024)).toFixed(2);
    throw new Error(`File size (${sizeMb} MB) exceeds the 10 MB maximum limit.`);
  }

  // Ensure canonical MIME type on File if the OS/Android picker left file.type blank.
  let normalizedFile = file;
  if (file.type !== mimeType) {
    normalizedFile = new File([file], file.name || 'fruit-image.jpg', {
      type: mimeType,
      lastModified: file.lastModified || Date.now(),
    });
  }

  if (normalizedFile.size <= TARGET_UPLOAD_MAX_BYTES) {
    return normalizedFile;
  }

  const img = await loadImageElement(normalizedFile);
  const longestSide = Math.max(img.naturalWidth || img.width, img.naturalHeight || img.height);
  const scale = longestSide > MAX_DIMENSION_PX ? MAX_DIMENSION_PX / longestSide : 1;
  const width = Math.max(1, Math.round((img.naturalWidth || img.width) * scale));
  const height = Math.max(1, Math.round((img.naturalHeight || img.height) * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return normalizedFile;
  }

  ctx.drawImage(img, 0, 0, width, height);

  const qualities = [0.88, 0.78, 0.68, 0.55];
  for (const quality of qualities) {
    const blob = await canvasToBlob(canvas, 'image/jpeg', quality);
    if (blob && blob.size <= TARGET_UPLOAD_MAX_BYTES) {
      const baseName = (normalizedFile.name || 'fruit-upload').replace(/\.[^.]+$/, '');
      return new File([blob], `${baseName}.jpg`, {
        type: 'image/jpeg',
        lastModified: Date.now(),
      });
    }
  }

  const fallbackBlob = await canvasToBlob(canvas, 'image/jpeg', 0.5);
  if (fallbackBlob && fallbackBlob.size < normalizedFile.size) {
    const baseName = (normalizedFile.name || 'fruit-upload').replace(/\.[^.]+$/, '');
    return new File([fallbackBlob], `${baseName}.jpg`, {
      type: 'image/jpeg',
      lastModified: Date.now(),
    });
  }

  return normalizedFile;
}
