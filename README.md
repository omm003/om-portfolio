# Om Prakash Pradhan: AI Portfolio with a RAG Assistant

**Live site:** https://om-portfolio-virid.vercel.app

Personal portfolio website for **Om Prakash Pradhan** (AI/ML Engineer | NLP & LLM Developer | GenAI Specialist | Data Engineer) with **Om's AI Assistant**, a retrieval-augmented chatbot that answers only from his CV (`OM.pdf`) and approved profile notes (`OM_PROFILE_NOTES.md`).

| Layer | Stack |
|---|---|
| Frontend | Angular 22 (standalone, zoneless, Signals, Router, RxJS), TypeScript 6.0, Tailwind CSS 4, `@lucide/angular`, Inter |
| Backend | Python 3.12, FastAPI, Pydantic v2, SlowAPI rate limiting |
| RAG | PyMuPDF, markdown-it-py, LangChain 1.x `RecursiveCharacterTextSplitter`, Sentence Transformers `BAAI/bge-small-en-v1.5`, ChromaDB (persistent), Gemini via `langchain-google-genai` |
| Hosting | Vercel (frontend), Render (backend), GitHub |

## Repository layout

```
.
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI app: GET /api/health, POST /api/chat, CORS, rate limit, errors
│   │   ├── config.py            # all settings from environment variables
│   │   ├── schemas.py           # Pydantic request / response models
│   │   └── rag/
│   │       ├── loaders.py       # PyMuPDF (per page, per heading) + Markdown (per heading) loaders
│   │       ├── text_utils.py    # cleaning, bullet normalisation, PDF line un-wrapping
│   │       ├── chunking.py      # 650-token chunks / 100 overlap, metadata, stable IDs, de-dup
│   │       ├── embeddings.py    # bge-small-en-v1.5 (normalised) as a LangChain Embeddings
│   │       ├── vectorstore.py   # persistent Chroma collection (cosine)
│   │       ├── ingest.py        # incremental, idempotent re-indexing
│   │       ├── retriever.py     # top-k search + relevance threshold
│   │       ├── guardrails.py    # sanitising, prompt-injection checks, fixed scope messages
│   │       ├── prompts.py       # grounded system prompt + structured output schema
│   │       ├── llm.py           # Gemini factory (structured JSON output)
│   │       └── chat_service.py  # orchestration and response mapping
│   ├── knowledge/
│   │   ├── OM.pdf               # official CV (indexed, never served)
│   │   └── OM_PROFILE_NOTES.md  # approved notes, overrides the CV (never served)
│   ├── scripts/ingest.py        # CLI: rebuild / refresh the vector index
│   ├── tests/                   # pytest suite
│   ├── requirements.txt, requirements-dev.txt, .env.example
├── frontend/
│   ├── src/app/
│   │   ├── chat/                # floating assistant: widget, store (signals), API service, markdown
│   │   ├── sections/            # hero, about, experience, skills, projects (+modal), education, ...
│   │   ├── data/profile.data.ts # website content
│   │   ├── layout/, shared/, pages/
│   ├── public/cv/OM_Prakash_Pradhan_CV.pdf   # byte-identical copy of OM.pdf
│   ├── public/images/om-portrait.jpeg
│   ├── e2e/                     # Playwright tests (desktop, tablet, mobile)
│   ├── scripts/set-env.mjs      # writes the production API URL at build time
│   └── vercel.json
├── render.yaml                  # Render Blueprint for the backend
├── OM.pdf, om_profile.jpeg      # original supplied files
```

## How the assistant works

1. **Load.** `OM.pdf` is read with PyMuPDF page by page. Lines are re-joined where the PDF wrapped them, and ALL-CAPS headings (`EXPERIENCE`, `EDUCATION`, ...) become sections that carry the page number. `OM_PROFILE_NOTES.md` is parsed with markdown-it-py into heading-path sections such as `Projects > KIIT-GPT`. HTML comments (instructions and placeholders) are stripped and empty sections are skipped.
2. **Chunk.** `RecursiveCharacterTextSplitter` measures length with the embedding model's own tokenizer: about 650 tokens per chunk with 100 tokens of overlap. Each chunk gets a short header (`Education (Om Prakash Pradhan)`) and metadata: `source`, `page` (PDF), `section`, `priority` (notes = 1 / primary, CV = 2 / secondary), `chunk_index` and `token_count`.
3. **Index.** Chunk IDs are SHA-256 hashes of content plus metadata. Re-indexing adds new chunks, deletes stale ones and leaves unchanged ones alone, so it never creates duplicates.
4. **Retrieve.** The question, plus a follow-up-aware variant that includes the previous user turn, is embedded. The top 6 chunks are kept if their cosine similarity is ≥ 0.50 and within 0.18 of the best match.
5. **Generate.** Gemini receives the system rules, the session history and the context blocks, with notes ordered before the CV and labelled `primary`. It returns structured JSON: `category` (`answerable` / `no_information` / `out_of_scope`), `answer` and `cited_blocks`.
6. **Map.** `out_of_scope` returns the fixed scope message. `no_information`, or any "answer" without retrieved evidence, returns the fixed no-information message. Otherwise the answer is returned with de-duplicated sources (`document`, `page`, `section`).

**Guardrails.** Input is validated (Pydantic, 1,000-character limit, 10 history turns) and sanitised (control and bidi characters removed). Regex checks catch common prompt-injection phrasing before any LLM call. Retrieved text and history are wrapped and labelled as data, and the system prompt tells the model to ignore instructions inside them. The API key lives only in backend environment variables. CORS allows only the configured origins, and SlowAPI applies per-IP limits (`12/minute;150/day` by default) that a forged `X-Forwarded-For` cannot bypass. The API serves only `/api/health` and `/api/chat`: no static files, so neither the notes nor ChromaDB are reachable. Docs are disabled in production, and visitor messages are not stored or logged (only their length, category and latency).

## Run locally

Prerequisites: **Python 3.12**, **Node.js 26** (Angular 22 also accepts Node ≥ 22.22 or 24.15), and a Gemini API key from <https://aistudio.google.com/apikey>.

> **Keep the project out of OneDrive** (or other cloud-synced folders). OneDrive converts files into placeholders that Angular does not treat as regular files, so Tailwind is skipped and the site renders unstyled. `npm start` / `npm run build` check for this and stop with a message.

### 1. Backend (http://localhost:8000)

```powershell
cd backend
py -3.12 -m venv .venv
.\.venv\Scripts\Activate.ps1          # macOS/Linux: source .venv/bin/activate
pip install -r requirements-dev.txt
Copy-Item .env.example .env           # macOS/Linux: cp .env.example .env
# edit .env and set GOOGLE_API_KEY=...
python -m scripts.ingest              # first run downloads the embedding model (~130 MB)
uvicorn app.main:app --reload --port 8000
```

Check it: `curl http://localhost:8000/api/health` should return `"status":"ok"`. Swagger UI is at http://localhost:8000/api/docs (development only).

### 2. Frontend (http://localhost:4200)

```powershell
cd frontend
npm install
npm start
```

In development the frontend calls `http://localhost:8000` (`src/environments/environment.ts`).

### 3. Tests

```powershell
# Backend: extraction, chunking, embeddings, re-indexing, retrieval, conflicts,
# guardrails, chat service, API contract, CORS, rate limiting, file exposure
cd backend
python -m pytest

# Optional live tests against the real Gemini model (uses API quota)
$env:RUN_LIVE_TESTS="1"; python -m pytest tests/test_live_gemini.py -v

# Frontend unit tests (Vitest): chat interactions, hero links, projects, navbar, markdown safety
cd ../frontend
npm test

# End-to-end (Playwright) on desktop, tablet and mobile viewports
npx playwright install chromium   # first time only
npm run e2e
```

## Updating the knowledge base

`backend/knowledge/OM_PROFILE_NOTES.md` is the editable source of truth for the assistant.

1. Open the file. The comment block at the top explains the rules.
2. Write plain, factual sentences under `##` / `###` headings, one topic per heading. Headings become source metadata shown under answers.
3. To correct the CV (a newer CGPA, for example), write the new value in the notes. **Notes override the CV** when they conflict.
4. Fill or delete the placeholder comments (`<!-- ... -->`). Comments are never indexed, and empty sections are skipped.
5. Re-index:
   ```powershell
   cd backend
   python -m scripts.ingest            # incremental (add / replace / delete changed chunks)
   python -m scripts.ingest --dry-run  # preview the chunks without writing
   python -m scripts.ingest --rebuild  # drop and rebuild the collection
   ```
6. Restart the API if it is running. On Render, commit and push: the build runs ingestion automatically.

To replace the CV, overwrite **both** `backend/knowledge/OM.pdf` (indexed) and `frontend/public/cv/OM_Prakash_Pradhan_CV.pdf` (download) with the new file, then re-index. The website text lives in `frontend/src/app/data/profile.data.ts`; keep it consistent with the notes.

## Deployment

### Backend on Render

1. Push the repository to GitHub.
2. In Render choose **New → Blueprint** and select the repo. `render.yaml` creates `om-portfolio-api` with:
   - build: `pip install -r requirements.txt && python -m scripts.ingest`, which bakes the vector index and the embedding model into the deploy;
   - start: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`;
   - health check: `/api/health`.
3. Set the secret environment variables in the dashboard:
   - `GOOGLE_API_KEY`: your Gemini key.
   - `ALLOWED_ORIGINS`: your Vercel URL(s), e.g. `https://om-portfolio.vercel.app,https://www.yourdomain.com`.
   - Optional: `ALLOWED_ORIGIN_REGEX` for preview deployments, `GEMINI_MODEL` to switch models.
4. Use the **Starter** plan or higher. PyTorch plus the embedding model need about 400 MB of RAM, which is very tight on the 512 MB free tier, and free instances also sleep (about 30–60 s cold starts).

### Frontend on Vercel

1. **Add New → Project**, import the repo, and set **Root Directory** to `frontend`. `vercel.json` provides the build command (`npm run build`), the output directory (`dist/frontend/browser`), SPA rewrites, security headers and a `Content-Disposition` header that makes the CV download as `OM_Prakash_Pradhan_CV.pdf`.
2. Add the environment variable `NG_APP_API_URL` = your Render URL, e.g. `https://om-portfolio-api.onrender.com` (no trailing slash). It is compiled into the bundle by `scripts/set-env.mjs`. It is a public URL, not a secret.
3. Node version: `package.json` declares `"engines": {"node": ">=26.0.0"}`. If Vercel does not offer Node 26 yet, choose 24.x under Project Settings → Build & Deployment and change `engines` to `>=24.15.0`.
4. Deploy, then add the final Vercel domain to `ALLOWED_ORIGINS` on Render.
5. If your API is not on `*.onrender.com` (a custom domain, for example), update `connect-src` in the CSP in `vercel.json`.

## API

`GET /api/health`

```json
{ "status": "ok", "version": "1.0.0", "knowledge_base_ready": true, "indexed_chunks": 25, "llm_configured": true }
```

`POST /api/chat`

```json
// request
{ "message": "Where did Om do his industrial training?", "history": [{ "role": "user", "content": "..." }, { "role": "assistant", "content": "..." }] }
// 200
{ "answer": "Om completed AI/ML industrial training at CTTC ...", "sources": [{ "document": "OM.pdf", "page": 1, "section": "Experience" }], "in_scope": true }
```

Errors share one shape: `{"error": {"code": "...", "message": "...", "details": [...]}}`.

| Status | code | When |
|---|---|---|
| 422 | `invalid_request` / `message_too_long` | validation failed |
| 429 | `rate_limited` | per-IP limit exceeded |
| 503 | `assistant_unavailable` | Gemini or the index is unavailable, or no API key |
| 500 | `internal_error` | unexpected error (details are logged, not returned) |

## Content notes for Om

- **SAIL Tender AI RAG** is listed as a featured project, but neither the CV nor the public GitHub repositories describe it. The card says "Details coming soon" with no repository link, and the assistant will say it has no verified information. Fill in its section in `OM_PROFILE_NOTES.md` and in `profile.data.ts`.
- KIIT-GPT and Face Recognition details come from the public repository descriptions on github.com/omm003, and their repository links were confirmed to exist.
- **Hobbies** and **Values** are empty placeholders until you approve content. The academic figures (CGPA 7.68) match the CV; update the notes if a newer figure exists.
