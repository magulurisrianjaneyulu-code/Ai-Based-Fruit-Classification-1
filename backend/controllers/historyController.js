import {
  clearClassifications,
  deleteClassificationById,
  getClassificationById,
  getClassifications,
} from '../database/db.js';

function parsePositiveId(rawId) {
  const parsed = Number(rawId);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    return null;
  }
  return parsed;
}

export function listHistory(req, res, next) {
  try {
    const search = typeof req.query.search === 'string' ? req.query.search.slice(0, 100) : '';
    const fruit = typeof req.query.fruit === 'string' ? req.query.fruit.slice(0, 80) : '';

    const items = getClassifications({ search, fruit });
    return res.status(200).json({
      success: true,
      count: items.length,
      data: items,
    });
  } catch (error) {
    return next(error);
  }
}

export function getHistoryItem(req, res, next) {
  try {
    const id = parsePositiveId(req.params.id);
    if (!id) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_ID',
          message: 'Classification ID must be a positive integer.',
        },
      });
    }

    const record = getClassificationById(id);
    if (!record) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'RECORD_NOT_FOUND',
          message: 'Classification record not found.',
        },
      });
    }

    return res.status(200).json({
      success: true,
      data: record,
    });
  } catch (error) {
    return next(error);
  }
}

export function deleteHistoryItem(req, res, next) {
  try {
    const id = parsePositiveId(req.params.id);
    if (!id) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_ID',
          message: 'Classification ID must be a positive integer.',
        },
      });
    }

    const deleted = deleteClassificationById(id);
    if (!deleted) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'RECORD_NOT_FOUND',
          message: 'Classification record not found.',
        },
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Classification record deleted.',
    });
  } catch (error) {
    return next(error);
  }
}

export function clearHistory(_req, res, next) {
  try {
    const deletedCount = clearClassifications();
    return res.status(200).json({
      success: true,
      deletedCount,
      message: 'Classification history cleared.',
    });
  } catch (error) {
    return next(error);
  }
}
