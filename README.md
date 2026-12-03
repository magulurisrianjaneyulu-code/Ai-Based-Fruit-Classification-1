# FruitAI — AI-Based Fruit Classification Web Application Using Google Gemini API

**Internship Project Title:** Design and Development of an AI-Based Fruit Classification Web Application Using Google Gemini API  
**Project Owner:** MAGULURI SRI ANJANEYULU  

---

## 1. Introduction

**FruitAI** is a full-stack 3D AI web application that recognizes fruits from uploaded images or live camera snapshots using the **Google Gemini multimodal API**. It pairs real-time computer vision analysis with interactive procedural **Three.js / React Three Fiber** 3D fruit models, dark/light glassmorphic UI, and persistent **SQLite** classification history.

## 2. Project Objectives

- Develop a responsive, futuristic 3D web interface using React, Vite, Tailwind CSS, Three.js, and Framer Motion.
- Build a secure Node.js + Express.js backend that keeps Google Gemini API credentials strictly server-side.
- Support drag-and-drop image uploads (JPEG, PNG, WebP up to 10 MB) as well as live webcam/mobile camera capture via `getUserMedia`.
- Validate uploads rigorously (MIME type, size limit, binary magic-byte verification) without storing uploaded images permanently on disk.
- Persist structured fruit classification records and contact form submissions in SQLite using parameterized queries.
- Handle non-fruit or unclear images honestly without fabricating confidence scores or hallucinating results.

## 3. Features

- **Interactive 3D Hero & Fruit Gallery:** Procedural 3D Apple, Banana, Mango, Orange, Grapes, Pineapple, and Strawberry models with mouse/touch drag controls, floating particles, studio lighting, and WebGL fallback visuals.
- **Image Upload & Live Camera:** Drag-and-drop upload, file picker, front/rear camera switcher, HTML5 Canvas photo capture, preview, replace/remove, and animated AI scanning loader.
- **Structured AI Result View:** Displays identified fruit name, botanical category, AI description, characteristics, approximate nutritional info with caveats, common uses, non-medical health notes with disclaimer, and matching 3D fruit model.
- **Persistent Classification History:** Search by fruit/category/description, filter by fruit name, inspect past 3D results, delete individual records, or clear all records with confirmation.
- **Contact Form:** Client- and server-validated contact form saved to SQLite.
- **Dark & Light Themes:** Smooth theme switcher persisted in `localStorage`.

## 4. Technology Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 18, Vite, Tailwind CSS, Three.js, React Three Fiber (`@react-three/fiber`, `@react-three/drei`), Framer Motion, Lucide React, React Router |
| **Backend** | Node.js, Express.js, Multer (memory storage), Helmet, CORS, Express Rate Limit, Dotenv |
| **AI Engine** | Google Gemini Multimodal REST API (`GEMINI_MODEL` configurable via env) |
| **Database** | SQLite (`node:sqlite` built-in `DatabaseSync`) |

## 5. Folder Structure

```text
AI-Based Fruit Classification/
├── frontend/
│   ├── src/
│   │   ├── components/       # Navbar, Footer, CameraCapture, LoadingScanner
│   │   ├── pages/            # HomePage, ClassifyPage, ResultPage, HistoryPage, AboutPage, ContactPage
│   │   ├── three/            # Procedural 3D FruitModels, HeroFruitScene, FruitGalleryScene, ResultFruitCanvas
│   │   ├── services/         # API client (api.js)
│   │   ├── styles/           # Tailwind & theme CSS
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── backend/
│   ├── controllers/          # classifyController, historyController, contactController
│   ├── routes/               # Express REST API router
│   ├── middleware/           # upload.js (Multer + magic bytes), errorHandler.js
│   ├── services/             # geminiService.js (timeout, retries, JSON validation)
│   ├── database/             # db.js (SQLite schema & parameterized queries)
│   ├── server.js
│   ├── package.json
│   └── .env.example
├── package.json              # Root scripts to run frontend & backend together
├── .gitignore
└── README.md
```

## 6. Google Gemini API Configuration

1. Obtain an API key from [Google AI Studio](https://aistudio.google.com/).
2. Copy `backend/.env.example` to `backend/.env` (if not already present) and configure:

```env
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
GEMINI_API_KEY=your_actual_gemini_api_key_here
GEMINI_MODEL=gemini-3.5-flash-lite
GEMINI_TIMEOUT_MS=30000
GEMINI_MAX_RETRIES=3
```

> **Security Note:** Never commit `backend/.env` to version control and never expose `GEMINI_API_KEY` in frontend code.

## 7. Database Structure

SQLite database file is initialized automatically at `backend/database/fruitai.db`:

- **`classifications`**
  - `id` (INTEGER PRIMARY KEY AUTOINCREMENT)
  - `fruit_name` (TEXT)
  - `category` (TEXT)
  - `description` (TEXT)
  - `characteristics_json` (TEXT)
  - `nutrition_json` (TEXT)
  - `common_uses_json` (TEXT)
  - `health_info` (TEXT)
  - `confidence` (REAL, nullable)
  - `created_at` (TEXT ISO timestamp)
- **`contacts`**
  - `id` (INTEGER PRIMARY KEY AUTOINCREMENT)
  - `name` (TEXT)
  - `email` (TEXT)
  - `message` (TEXT)
  - `created_at` (TEXT ISO timestamp)

## 8. Installation & Localhost Execution

### Install all dependencies
```bash
npm run install:all
```

### Run both Frontend & Backend together
```bash
npm run dev
```
- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:5000

### Run individually
```bash
npm run dev:backend
npm run dev:frontend
```

## 9. API Documentation

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Returns backend, SQLite, and Gemini configuration status |
| `POST` | `/api/classify` | Accepts `multipart/form-data` (`image`), validates JPEG/PNG/WebP ≤ 10 MB, calls Gemini API, saves valid fruit result to SQLite |
| `GET` | `/api/history` | Lists saved classification records (supports `?search=` and `?fruit=`) |
| `GET` | `/api/history/:id` | Retrieves a single classification record |
| `DELETE` | `/api/history/:id` | Deletes a single classification record |
| `DELETE` | `/api/history` | Clears all classification records |
| `POST` | `/api/contact` | Validates and stores a contact form submission |

## 10. Troubleshooting

- **"Google Gemini API key is not configured"**: Open `backend/.env`, set a valid `GEMINI_API_KEY`, and restart the backend server.
- **Camera permission denied**: Ensure you are accessing the site on `http://localhost:5173` (or HTTPS) and allow camera access in browser site settings.
- **3D canvas not rendering**: Verify WebGL is enabled in your browser; otherwise FruitAI automatically switches to an optimized 2D fallback visual.
- **Port already in use**: Free ports `5000` or `5173`, or update `PORT` in `backend/.env` and the proxy target in `frontend/vite.config.js`.
