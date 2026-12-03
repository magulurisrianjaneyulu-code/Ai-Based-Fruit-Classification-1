import dotenv from 'dotenv';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import app from './app.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ENV_PATH = path.join(__dirname, '.env');

dotenv.config({ path: ENV_PATH });

// Hot-reload backend/.env edits so saving GEMINI_API_KEY takes effect immediately
if (fs.existsSync(ENV_PATH)) {
  fs.watch(ENV_PATH, { persistent: false }, () => {
    try {
      dotenv.config({ path: ENV_PATH, override: true });
    } catch {
      // Ignore transient partial file writes while editor saves
    }
  });
}

const PORT = Number(process.env.PORT) || 5000;

app.listen(PORT, () => {
  console.log(`FruitAI backend listening on http://localhost:${PORT}`);
});
