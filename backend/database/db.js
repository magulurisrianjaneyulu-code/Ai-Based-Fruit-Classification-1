import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const isServerless = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
const DB_DIR = isServerless ? os.tmpdir() : __dirname;
const DB_PATH = path.join(DB_DIR, 'fruitai.db');

let DatabaseSyncClass = null;
try {
  const sqliteModule = await import('node:sqlite');
  DatabaseSyncClass = sqliteModule.DatabaseSync;
} catch {
  DatabaseSyncClass = null;
}

let dbInstance = null;

// Ephemeral in-memory fallback only if running on a Node runtime without node:sqlite
const memoryStore = {
  nextClassId: 1,
  nextContactId: 1,
  classifications: [],
  contacts: [],
};

/**
 * Initializes and returns the singleton SQLite database instance (or null if unavailable).
 */
export function getDatabase() {
  if (!DatabaseSyncClass) {
    return null;
  }

  if (dbInstance) {
    return dbInstance;
  }

  fs.mkdirSync(DB_DIR, { recursive: true });
  const db = new DatabaseSyncClass(DB_PATH);

  try {
    db.exec('PRAGMA journal_mode = WAL;');
  } catch {
    // Some serverless tmp filesystems do not support WAL mode
  }
  db.exec('PRAGMA foreign_keys = ON;');

  db.exec(`
    CREATE TABLE IF NOT EXISTS classifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      fruit_name TEXT NOT NULL,
      category TEXT,
      description TEXT,
      characteristics_json TEXT NOT NULL DEFAULT '[]',
      nutrition_json TEXT NOT NULL DEFAULT '{}',
      common_uses_json TEXT NOT NULL DEFAULT '[]',
      health_info TEXT,
      confidence REAL,
      created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    );

    CREATE INDEX IF NOT EXISTS idx_classifications_fruit_name
      ON classifications (fruit_name);

    CREATE INDEX IF NOT EXISTS idx_classifications_created_at
      ON classifications (created_at DESC);

    CREATE TABLE IF NOT EXISTS contacts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    );
  `);

  dbInstance = db;
  return dbInstance;
}

function safeJsonParse(raw, fallback) {
  if (!raw || typeof raw !== 'string') return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function mapClassificationRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    fruitName: row.fruit_name,
    category: row.category || 'Fruit',
    description: row.description || '',
    characteristics: safeJsonParse(row.characteristics_json, []),
    nutrition: safeJsonParse(row.nutrition_json, { calories: 'Not available', vitamins: [] }),
    commonUses: safeJsonParse(row.common_uses_json, []),
    healthInfo: row.health_info || '',
    confidence: row.confidence ?? null,
    createdAt: row.created_at,
  };
}

/**
 * Saves a verified fruit classification record into SQLite.
 */
export function insertClassification(record) {
  const db = getDatabase();
  if (!db) {
    const item = {
      id: memoryStore.nextClassId++,
      fruitName: record.fruitName,
      category: record.category || 'Fruit',
      description: record.description || '',
      characteristics: Array.isArray(record.characteristics) ? record.characteristics : [],
      nutrition: record.nutrition || { calories: 'Not available', vitamins: [] },
      commonUses: Array.isArray(record.commonUses) ? record.commonUses : [],
      healthInfo: record.healthInfo || '',
      confidence: typeof record.confidence === 'number' ? record.confidence : null,
      createdAt: new Date().toISOString(),
    };
    memoryStore.classifications.unshift(item);
    return item;
  }

  const stmt = db.prepare(`
    INSERT INTO classifications (
      fruit_name,
      category,
      description,
      characteristics_json,
      nutrition_json,
      common_uses_json,
      health_info,
      confidence
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const info = stmt.run(
    record.fruitName,
    record.category || 'Fruit',
    record.description || '',
    JSON.stringify(Array.isArray(record.characteristics) ? record.characteristics : []),
    JSON.stringify(record.nutrition || { calories: 'Not available', vitamins: [] }),
    JSON.stringify(Array.isArray(record.commonUses) ? record.commonUses : []),
    record.healthInfo || '',
    typeof record.confidence === 'number' ? record.confidence : null
  );

  return getClassificationById(Number(info.lastInsertRowid));
}

/**
 * Retrieves classification history with optional search and fruit filter.
 */
export function getClassifications({ search = '', fruit = '' } = {}) {
  const db = getDatabase();
  if (!db) {
    return memoryStore.classifications.filter((item) => {
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        item.fruitName.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q);
      const f = fruit.trim().toLowerCase();
      const matchesFruit = !f || f === 'all' || item.fruitName.toLowerCase() === f;
      return matchesSearch && matchesFruit;
    });
  }

  const conditions = [];
  const params = [];

  if (search && search.trim()) {
    const term = `%${search.trim()}%`;
    conditions.push('(fruit_name LIKE ? OR category LIKE ? OR description LIKE ?)');
    params.push(term, term, term);
  }

  if (fruit && fruit.trim() && fruit.trim().toLowerCase() !== 'all') {
    conditions.push('LOWER(fruit_name) = LOWER(?)');
    params.push(fruit.trim());
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const query = `
    SELECT id, fruit_name, category, description, characteristics_json,
           nutrition_json, common_uses_json, health_info, confidence, created_at
    FROM classifications
    ${whereClause}
    ORDER BY datetime(created_at) DESC, id DESC
  `;

  const rows = db.prepare(query).all(...params);
  return rows.map(mapClassificationRow);
}

/**
 * Retrieves one classification record by numeric ID.
 */
export function getClassificationById(id) {
  const db = getDatabase();
  if (!db) {
    return memoryStore.classifications.find((item) => item.id === id) || null;
  }

  const row = db.prepare(`
    SELECT id, fruit_name, category, description, characteristics_json,
           nutrition_json, common_uses_json, health_info, confidence, created_at
    FROM classifications
    WHERE id = ?
  `).get(id);

  return mapClassificationRow(row);
}

/**
 * Deletes a single classification record by ID. Returns true if deleted.
 */
export function deleteClassificationById(id) {
  const db = getDatabase();
  if (!db) {
    const idx = memoryStore.classifications.findIndex((item) => item.id === id);
    if (idx === -1) return false;
    memoryStore.classifications.splice(idx, 1);
    return true;
  }

  const result = db.prepare('DELETE FROM classifications WHERE id = ?').run(id);
  return result.changes > 0;
}

/**
 * Clears all classification history records. Returns number of deleted rows.
 */
export function clearClassifications() {
  const db = getDatabase();
  if (!db) {
    const count = memoryStore.classifications.length;
    memoryStore.classifications = [];
    return count;
  }

  const result = db.prepare('DELETE FROM classifications').run();
  return Number(result.changes || 0);
}

/**
 * Persists a validated contact form submission.
 */
export function insertContact({ name, email, message }) {
  const db = getDatabase();
  if (!db) {
    const id = memoryStore.nextContactId++;
    memoryStore.contacts.push({ id, name, email, message, createdAt: new Date().toISOString() });
    return id;
  }

  const stmt = db.prepare(`
    INSERT INTO contacts (name, email, message)
    VALUES (?, ?, ?)
  `);
  const result = stmt.run(name, email, message);
  return Number(result.lastInsertRowid);
}

/**
 * Verifies database responsiveness.
 */
export function checkDatabaseHealth() {
  const db = getDatabase();
  if (!db) {
    return true;
  }
  const row = db.prepare('SELECT 1 AS ok').get();
  return row?.ok === 1;
}
