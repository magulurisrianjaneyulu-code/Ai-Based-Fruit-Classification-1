import { insertContact } from '../database/db.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function sanitizeText(value) {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim();
}

export function submitContact(req, res, next) {
  try {
    const name = sanitizeText(req.body?.name);
    const email = sanitizeText(req.body?.email).toLowerCase();
    const message = sanitizeText(req.body?.message);

    const errors = {};

    if (!name || name.length < 2 || name.length > 100) {
      errors.name = 'Name must be between 2 and 100 characters.';
    }

    if (!email || email.length > 150 || !EMAIL_REGEX.test(email)) {
      errors.email = 'Please enter a valid email address.';
    }

    if (!message || message.length < 10 || message.length > 2000) {
      errors.message = 'Message must be between 10 and 2000 characters.';
    }

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Please correct the highlighted form fields.',
          fields: errors,
        },
      });
    }

    const id = insertContact({ name, email, message });

    return res.status(201).json({
      success: true,
      data: { id },
      message: 'Thank you for reaching out! Your message has been recorded successfully.',
    });
  } catch (error) {
    return next(error);
  }
}
