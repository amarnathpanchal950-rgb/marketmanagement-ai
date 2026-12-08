# MarketMate AI

**MarketMate AI** is a friendly, interactive 3D full-stack AI marketing assistant designed specifically for non-technical small business owners (cafés, restaurants, local retail shops, clothing boutiques, salons, and home businesses).

Every screen uses plain, everyday English with zero marketing jargon, interactive 3D glassmorphism cards, light/dark mode, and built-in business-aware fallbacks so every feature works seamlessly even offline or without API keys.

---

## Project Structure

```text
├── backend/
│   ├── app/
│   │   ├── config.py              # Environment & CORS configuration
│   │   ├── main.py                # FastAPI routes & error handlers
│   │   ├── schemas.py             # Strict Pydantic input/output schemas
│   │   ├── security.py            # Security headers, rate limiter, sanitization
│   │   └── services/
│   │       ├── gemini_service.py  # Google Gemini JSON-schema AI + fallbacks
│   │       └── storage_service.py # Firebase Admin Firestore + local JSON fallback
│   ├── tests/
│   │   └── test_api.py            # Pytest suite for endpoints & security
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/            # 3D Tilt cards, AnimatedCounter, AiThinkingLoader, Navbar, Sidebar
│   │   ├── context/               # AuthContext (Demo + Firebase), ThemeContext, ToastContext
│   │   ├── data/demoData.js       # "Chai & Crumb Café" demo dataset
│   │   ├── pages/                 # LandingPage, LoginPage, + 9 Dashboard/App pages
│   │   └── services/              # Firebase SDK + FastAPI client with fallbacks
│   └── package.json
├── .env.example
└── README.md
```

---

## Quick Start

### 1. Environment Variables (Optional)
Copy `.env.example` to `backend/.env` and `frontend/.env` if you want to connect your own **Google Gemini API key** or **Firebase project**.
> **Note:** You can leave keys blank to run the complete app with built-in business-aware fallbacks and the instant **Chai & Crumb Café** demo account.

### 2. Run the Backend (FastAPI)
```bash
cd backend
python -m pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
API docs: `http://localhost:8000/docs`  
Health check: `http://localhost:8000/health`

### 3. Run the Frontend (React + Vite)
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser and click **Try Live Demo Instantly**.

---

## Security Highlights
- **HTTP Security Headers**: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, and `Content-Security-Policy`.
- **Rate Limiting**: Sliding-window IP rate limiter on AI endpoints.
- **Strict Input Validation**: Pydantic bounds + regex/allowlist checks on user IDs and collections to prevent path traversal or injection.
- **Protected Routes**: `/app/*` routes require authentication and redirect unauthenticated visitors to `/login`.
