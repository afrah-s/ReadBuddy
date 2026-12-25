# ReadBuddy

Solo app for the **Sarvam Year-End Hackathon (Read More Books track)**.

## How it works
- **`/api`**: FastAPI backend for Render. Accepts a JPG/PNG at `POST /pages`, calls Sarvam Document AI (`client.doc_ai.parse`) in a threadpool so the event loop stays responsive, and returns the extracted Markdown text.
- **`/web`**: Next.js + TypeScript + Tailwind static export (`output: "export"`) for Cloudflare Pages. Mobile-first UI to take or choose a photo and view the extracted text.

The current app also explains extracted text in Kannada or Hindi (`POST /explain`, Sarvam 105B), generates a three-question comprehension quiz (`POST /quiz`), and reads explanations aloud (`POST /speak`, Bulbul). The quiz gives immediate feedback and a final score. Saved reviews and spoken answers are planned; they are not yet implemented.

### Try the flow

1. Start the backend and frontend using the steps below.
2. Open the local site and choose a clear JPG or PNG of an English book page (up to 10 MB).
3. Select **Extract text** and wait for Document AI to finish.
4. Choose Kannada or Hindi to explain the page, listen to the explanation, or start the quiz.

Sarvam calls require an API key and available credits. Processing time depends on the document and the upstream service.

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

Set `NEXT_PUBLIC_API_URL` to the deployed Render backend URL before building the frontend. On Render, set `SARVAM_API_KEY` and `ALLOWED_ORIGINS` to the Cloudflare Pages site origin. Start the backend from `api` with `uvicorn main:app --host 0.0.0.0 --port $PORT` on Render. The `/health` endpoint returns the backend status.

## Tests

From `api`, run the Document AI unit tests with the backend environment activated:

```powershell
python -m unittest discover -s tests -v
```

These tests use a simulated Sarvam response and do not consume credits. From `web`, run `npm run typecheck` and `npm run build` to verify the frontend. A real photo upload with a configured Sarvam key is needed to verify the live integration.
