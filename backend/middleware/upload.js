import multer from 'multer';

export const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
export const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export class UploadValidationError extends Error {
  constructor(message, code = 'INVALID_UPLOAD') {
    super(message);
    this.name = 'UploadValidationError';
    this.status = 400;
    this.code = code;
  }
}

/**
 * Verifies file magic bytes to confirm actual JPEG, PNG, or WebP content.
 */
export function hasValidImageSignature(buffer, mimeType) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) {
    return false;
  }

  if (mimeType === 'image/jpeg') {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }

  if (mimeType === 'image/png') {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47 &&
      buffer[4] === 0x0d &&
      buffer[5] === 0x0a &&
      buffer[6] === 0x1a &&
      buffer[7] === 0x0a
    );
  }

  if (mimeType === 'image/webp') {
    const riff = buffer.subarray(0, 4).toString('ascii');
    const webp = buffer.subarray(8, 12).toString('ascii');
    return riff === 'RIFF' && webp === 'WEBP';
  }

  return false;
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      cb(
        new UploadValidationError(
          'Unsupported file format. Please upload a JPEG, PNG, or WebP image.',
          'UNSUPPORTED_MEDIA_TYPE'
        )
      );
      return;
    }
    cb(null, true);
  },
});

export const uploadSingleImage = upload.single('image');
