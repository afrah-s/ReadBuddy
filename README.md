# ReadBuddy

Solo app for the **Sarvam Year-End Hackathon (Read More Books track)**.

## Task 1: Photo to Text
- **`/api`**: FastAPI backend for Render. Accepts a JPG/PNG at `POST /pages`, calls Sarvam Document AI (`client.doc_ai.parse`) in a threadpool so the event loop stays responsive, and returns the extracted Markdown text.
- **`/web`**: Next.js + TypeScript + Tailwind static export (`output: "export"`) for Cloudflare Pages. Mobile-first UI to take or choose a photo and view the extracted text.

## Environment Setup

### Backend (`api/.env`)
Copy `api/.env.example` to `api/.env` and set your `SARVAM_API_KEY`:
```powershell
Copy-Item api\.env.example api\.env
```
`SARVAM_API_KEY` must stay **only** in `api/.env` (gitignored). Never commit or expose it in `/web`.

### Frontend (`web/.env.local`)
Copy `web/.env.example` to `web/.env.local`:
```powershell
Copy-Item web\.env.example web\.env.local
```

## Run Locally (Windows PowerShell)

### 1. Start the FastAPI backend
```powershell
cd api
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

### 2. Start the Next.js frontend (in a second terminal)
```powershell
cd web
npm install
npm run dev
```

Open `http://localhost:3000`.

## Static Build (Cloudflare Pages)
```powershell
cd web
npm run build
```
The static site is generated in `web/out`.
