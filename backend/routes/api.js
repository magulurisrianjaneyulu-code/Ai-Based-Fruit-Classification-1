import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { classifyFruit } from '../controllers/classifyController.js';
import { submitContact } from '../controllers/contactController.js';
import {
  clearHistory,
  deleteHistoryItem,
  getHistoryItem,
  listHistory,
} from '../controllers/historyController.js';
import { checkDatabaseHealth } from '../database/db.js';
import { uploadSingleImage } from '../middleware/upload.js';
import { getConfiguredModel, isGeminiConfigured } from '../services/geminiService.js';

const router = Router();

const classifyLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Too many classification requests. Please wait a minute and try again.',
    },
  },
});

const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Too many contact submissions. Please try again later.',
    },
  },
});

router.get('/health', (_req, res) => {
  const dbOk = checkDatabaseHealth();
  const geminiConfigured = isGeminiConfigured();

  res.status(dbOk ? 200 : 503).json({
    success: dbOk,
    status: dbOk ? 'ok' : 'degraded',
    database: dbOk ? 'connected' : 'error',
    geminiConfigured,
    geminiModel: getConfiguredModel(),
    timestamp: new Date().toISOString(),
  });
});

router.post('/classify', classifyLimiter, uploadSingleImage, classifyFruit);

router.get('/history', listHistory);
router.get('/history/:id', getHistoryItem);
router.delete('/history/:id', deleteHistoryItem);
router.delete('/history', clearHistory);

router.post('/contact', contactLimiter, submitContact);

export default router;
