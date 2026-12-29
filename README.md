<div align="center">

# ReadBuddy

**Don't just read pages — *feel* every story.**

An immersive, multilingual audio-book and comprehension companion built for the **Sarvam Year-End Hackathon (Read More Books track)**.

Photograph any English book page, step into its atmosphere with mood-matched **Sarvam Bulbul v4 Flash** narration and live **Web Audio** ambient soundscapes, switch seamlessly across **English, Kannada (ಕನ್ನಡ), and Hindi (हिन्दी)**, speak back what you remember with **Saaras v4**, and test understanding with **proof-backed Sarvam 105B quizzes**.

**Live App:** [https://readbuddy-6li.pages.dev/](https://readbuddy-6li.pages.dev/) 

</div>

---

## App Snapshots

| Opening Landing Page | Mood Dashboard (English) |
| :---: | :---: |
| ![ReadBuddy Landing Page](docs/screenshots/01-landing.png) | ![ReadBuddy English Dashboard](docs/screenshots/02-dashboard.png) |

| Open-Book Reader · Horror (English) | Trilingual Reader · Kannada (ಕನ್ನಡ) |
| :---: | :---: |
| ![The Fourth Knock Reader](docs/screenshots/03-reader-horror.png) | ![The Fourth Knock in Kannada](docs/screenshots/04-reader-kannada.png) |

| Mood Dashboard · Hindi (हिन्दी) |
| :---: |
| ![ReadBuddy Hindi Dashboard](docs/screenshots/05-dashboard-hindi.png) |

---

## Visual Story Worlds

Every genre pairs **custom atmospheric illustrations**, **Ken Burns camera motion**, **live CSS weather/mist/ember overlays**, **procedural Web Audio soundscapes**, and **emotion-tuned Sarvam narration**.

| Horror · *The Fourth Knock* | Mystery · *The Lantern on Alder Street* | Adventure · *The Brass Compass* |
| :---: | :---: | :---: |
| ![The Fourth Knock](web/public/stories/horror.jpg) | ![The Lantern on Alder Street](web/public/stories/mystery.jpg) | ![The Brass Compass](web/public/stories/adventure.jpg) |

| Warm · *Two Cups of Cardamom Tea* | Study · *How Rivers Shape Valleys* |
| :---: | :---: |
| ![Two Cups of Cardamom Tea](web/public/stories/warm.jpg) | ![How Rivers Shape Valleys](web/public/stories/calm.jpg) |

---

## Why ReadBuddy?

Reading long English pages is exhausting when the words sit flat on paper—especially for students more comfortable thinking and speaking in **Kannada** or **Hindi**.

ReadBuddy turns *any* single book page into an active 4-step reading loop:

1. **Snap & Clean** — Upload a JPG/PNG page photo; **Sarvam Document AI** turns it into crisp serif book typography inside an interactive 3D open-book spread.
2. **Listen With Emotion** — Read along beside the story with a **custom animated waveform player** and synced ambient music (eerie drone & knocks for Horror, midnight rain for Mystery, starlit shimmer for Adventure, warm hearth chords for Warm, calm focus tones for Study).
3. **Explain & Speak Back** — Get a plain 100–150 word explanation in **English, Kannada, or Hindi**, then record a voice summary (up to 28 seconds, code-mixing supported) to hear what you got right and what you missed.
4. **Verify What You Learned** — Answer 3 comprehension MCQs where **every single question must prove itself** with a verbatim sentence verified against the page text on the backend.

---

## Sarvam AI Stack (End-to-End)

| Capability | Sarvam API / SDK Call | Model | Engineering Details |
| :--- | :--- | :--- | :--- |
| **Photo → Text (OCR)** | `client.doc_ai.parse` | Document AI Parse | Async submit → poll → ZIP extract inside `run_in_threadpool`; validates JPG/PNG & 10 MB cap |
| **Explain Simply** | `client.chat.completions_v2` | `sarvam-105b` | `reasoning_effort="none"` so thinking tokens never exhaust `max_tokens` or leak; checks `finish_reason` |
| **Emotional Narration** | `client.text_to_speech.convert` | `bulbul:v4-flash` | Sentence-boundary chunking (>2,500 chars) + pure-Python `wave` join; mood-tuned `pace`, `pitch` & speaker overrides |
| **Voice Recall (STT)** | `client.speech_to_text.transcribe` | `saaras:v4` | `mode="codemix"` handles natural English terms inside Kannada/Hindi speech; 28s auto-stop inside 30s REST cap |
| **Grounded Recall Eval** | `client.chat.completions_v2` | `sarvam-105b` | Strict `json_schema` output comparing `<student_recall>` against `<page_text>` |
| **Verified Proof Quiz** | `client.chat.completions_v2` | `sarvam-105b` | Strict `json_schema` output; backend verifies verbatim `source_sentence` (whitespace-normalized), retries once, shuffles options |

### Mood-Matched Bulbul Voices

| Mood | English (`en-IN`) | Hindi (`hi-IN`) | Kannada (`kn-IN`) | Pace / Pitch |
| :--- | :--- | :--- | :--- | :--- |
| **Horror** | `varun_en_suspense` | `shubh_hi_stories_dramatic` | `suchitra_kn_narration` | `0.84` / `-0.12` |
| **Mystery** | `varun_en_suspense` | `shubh_hi_stories_dramatic` | `suchitra_kn_narration` | `0.88` / `-0.06` |
| **Adventure** | `shubh_en_audiobook` | `shubh_hi_stories_mixed` | `suchitra_kn_narration` | `0.98` / `+0.04` |
| **Warm** | `aditi_en_stories` | `roopa_hi_narration` | `suchitra_kn_narration` | `0.90` / `0.00` |
| **Study / Calm** | `shubh_en_narration_gentle` | `shubh_hi_stories_mixed` | `suchitra_kn_narration` | `0.92` / `0.00` |

---

## Architecture

```mermaid
flowchart LR
    U["Student (Mobile / Desktop)"] --> W["Next.js Static App (/web)\nCloudflare Pages"]
    W -->|"POST /pages · /explain · /speak · /recall · /quiz"| RL["FastAPI Proxy-Safe\nRate Limiter (/api)"]
    RL -->|"run_in_threadpool"| S["Sarvam AI SDK (sarvamai==0.1.52)"]
    S --> DOC["Document AI Parse"]
    S --> LLM["Sarvam 105B (V2 JSON Schema)"]
    S --> TTS["Bulbul v4 Flash (WAV)"]
    S --> STT["Saaras v4 (codemix)"]
    W --> WA["Web Audio API\nAmbient Soundscapes & SFX"]
    W --> LS["localStorage\nStats, Streak & Recent Pages"]
```

---

## Key Highlights

- **Full Trilingual Experience (`EN` · `ಕನ್ನಡ` · `हिन्दी`)** — Switching languages transforms the entire UI, all 5 built-in stories, scene captions, kinetic beat phrases (`Knock.` / `ಠಕ್.` / `ठक.`), quizzes, explanations, and **locks audio generation strictly to the chosen language**.
- **Zero-Copyright Procedural Soundscapes** — `web/src/lib/ambientAudio.ts` synthesizes eerie wind drones, triple wooden knocks, midnight rain, warm hearth chords, starlit wind, and paper page-turn rustles live with the Web Audio API. Automatically fades in and ducks underneath narrator speech.
- **Custom Animated Waveform Player** — Replaces the browser's default `<audio>` pill with a glowing Play/Pause orb, clickable 42-bar waveform scrubber, `-5s`/`+5s` skip, `0.85× / 1× / 1.25×` speed toggle, and mute control (no autoplay).
- **Grounded & Safe by Design**
  - Extracted book text and student transcripts are wrapped in XML delimiters (`<page_text>`, `<student_recall>`) and treated strictly as **untrusted data**, never instructions.
  - Quiz answers are validated against the source page text before returning; hallucinated proof lines are rejected and retried once.
  - **Proxy-safe per-IP + global backstop rate limiting** (`api/rate_limit.py`) prefers Cloudflare/Render edge headers (`True-Client-IP`, `CF-Connecting-IP`) and parses `X-Forwarded-For` from the **right** (`TRUSTED_PROXY_HOPS`) so spoofed left-side headers cannot bypass limits. Rejected `429` requests never hit Sarvam.
  - `SARVAM_API_KEY` lives exclusively in `api/.env` (gitignored) and is never exposed, logged, or returned.
- **Cohesive Editorial Design** — Animated dark midnight-indigo landing page (`LoginLanding.tsx`), midnight-indigo mood dashboard with arched live player & donut accuracy ring (`DashboardHome.tsx`), and unified **`EB Garamond` + `Inter`** typography with crisp `Noto Sans Kannada` & `Noto Sans Devanagari` rendering.
- **Static Export Ready** — `/web` uses `output: "export"` with zero server actions or API routes, deploying directly to Cloudflare Pages.

---

## API Reference (`/api`)

| Method | Path | Input | Output | Default Rate Limit (per IP / global, 60s) |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/health` | — | `{ status: "ok" }` | Unrestricted |
| `POST` | `/pages` | `multipart/form-data` (`file`: JPG/PNG ≤10 MB) | `{ text, job_id, status }` | `10` / `60` |
| `POST` | `/explain` | `{ text, language }` (`en` \| `kn` \| `hi`) | `{ explanation, language, model }` | `15` / `90` |
| `POST` | `/speak` | `{ text, language, mood? }` | Raw `audio/wav` bytes | `30` / `180` |
| `POST` | `/recall` | `multipart/form-data` (`file`: audio ≤5 MB, `page_text`, `language`) | `{ transcript, summary, got_right, missed_points, ... }` | `15` / `90` |
| `POST` | `/quiz` | `{ text, language }` | `{ questions[3], language, model }` | `12` / `60` |

---

## Project Structure

```text
ReadBuddy/
├── api/                         # FastAPI backend (Render)
│   ├── main.py                  # Routes, CORS, validation & rate limits
│   ├── config.py                # Env-driven config & limits
│   ├── rate_limit.py            # Proxy-safe sliding-window limiter
│   ├── sarvam_doc_ai.py         # Document AI Parse + polling + ZIP extract
│   ├── sarvam_explain.py        # Sarvam 105B V2 explanations
│   ├── sarvam_tts.py            # Bulbul v4 Flash + chunking + WAV join + mood prosody
│   ├── sarvam_recall.py         # Saaras v4 STT + Sarvam 105B recall feedback
│   ├── sarvam_quiz.py           # Sarvam 105B strict JSON quiz + proof check + shuffle
│   ├── tests/                   # Unit tests (mocked Sarvam responses)
│   ├── requirements.txt         # Pinned Python dependencies
│   └── .env.example             # Backend environment template
├── web/                         # Next.js static export (Cloudflare Pages)
│   ├── public/stories/          # 5 custom story illustrations (horror, mystery, adventure, warm, calm)
│   └── src/
│       ├── app/                 # layout.tsx, globals.css, page.tsx
│       ├── components/          # LoginLanding, DashboardHome, BookArtwork,
│       │                        # StoryAudioPlayer, AtmosphereBackdrop, MarkdownPage
│       └── lib/                 # moods, localizedStories, i18n, ambientAudio,
│                                # readingHistory, readerProfile
├── .gitignore                   # Protects api/.env, web/.env.local, builds & venvs
└── README.md
```

---

## Local Setup (Windows PowerShell)

### 1. Configure Environment
```powershell
Copy-Item api\.env.example api\.env
Copy-Item web\.env.example web\.env.local
```
Open `api/.env` and set your `SARVAM_API_KEY`. Keep `SARVAM_API_KEY` strictly in `api/.env`—never in `/web` or git.

### 2. Run the FastAPI Backend (Terminal 1)
```powershell
cd api
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

### 3. Run the Next.js Frontend (Terminal 2)
```powershell
cd web
npm install
npm run dev
```

Open **`http://localhost:3000`**.

---

## Deployment

### Backend — Render
- **Root Directory**: `api`
- **Build Command**: `pip install -r requirements.txt`
- **Start Command**: `uvicorn main:app --host 0.0.0.0 --port $PORT`
- **Environment Variables**:
  - `SARVAM_API_KEY` — your Sarvam API key
  - `ALLOWED_ORIGINS` — your Cloudflare Pages origin (e.g., `https://readbuddy-6li.pages.dev`)
  - `TRUST_PROXY_HEADERS=true` — enables safe client-IP detection behind Render's proxy
  - `TRUSTED_PROXY_HOPS=1` — adjust if additional reverse proxies sit in front

### Frontend — Cloudflare Pages
- **Root Directory**: `web`
- **Build Command**: `npm run build`
- **Build Output Directory**: `out`
- **Environment Variable**: `NEXT_PUBLIC_API_URL` = your live Render backend URL

---

## Verification

```powershell
# Backend syntax & unit tests (no Sarvam credits used)
cd api
python -m py_compile config.py rate_limit.py sarvam_doc_ai.py sarvam_explain.py sarvam_tts.py sarvam_quiz.py sarvam_recall.py main.py
python -m unittest discover -s tests -v

# Frontend typecheck & static production export
cd ..\web
npm run typecheck
npm run build
```

---

## Roadmap

- **Supabase Auth & Cloud Sync** — replace the isolated local `readerProfile.ts` & `readingHistory.ts` adapters with cross-device accounts, saved pages, and spaced-repetition review queues.
- **Custom Voice Picker** — expose additional Bulbul v4 Flash persona voices in the reader settings.
