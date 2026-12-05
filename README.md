<<<<<<< HEAD
# BriefReady

BriefReady turns an informal client request into a structured, evidence-backed analysis: confirmed, unclear, and missing requirements; vague-term flags; a brief made from confirmed source quotes; a deliverables checklist; and prioritized clarification questions.

## What is implemented

- React + Vite responsive single-page interface.
- Express API with input validation and explicit error responses.
- Gemini API adapter, configured only on the server.
- Zod validation for the structured model response.
- Exact source-substring checks for confirmed and unclear evidence.
- Brief and deliverables checklist assembled only from confirmed source quotes.
- Deterministic detection for a small list of common vague phrases.
- Editable brief, interactive checklist, and clipboard actions.
- Automated backend tests for evidence validation and brief grounding.

An AI key is required to analyze a request. Without it, the application reports a configuration error; it does not pretend an analysis succeeded. Requests are not stored by the application, but are sent to the configured AI provider for analysis. Review that provider's terms and disclose its use for the hackathon.

## Requirements

- Node.js 20 or newer
- npm
- A Gemini API key for live AI analysis

## Local setup

From the project root:

```powershell
npm install
Copy-Item server\.env.example server\.env
```

Open `server\.env` and set `GEMINI_API_KEY` to your own key. Do not commit this file or put the key in frontend code. The example uses `gemini-2.5-flash`; set `GEMINI_MODEL` in `server\.env` if you need to use another model available to your account.

Start the frontend and API together:

```powershell
npm run dev
```

Open the Vite URL printed in the terminal (normally `http://localhost:5173`). The API listens on `http://localhost:4000`.

## Verify

Run backend tests:

```powershell
npm test
```

Build the frontend:

```powershell
npm run build
```

Check the API health endpoint in a second PowerShell window:

```powershell
Invoke-RestMethod http://localhost:4000/api/health
```

To try the API directly:

```powershell
Invoke-RestMethod -Method Post -Uri http://localhost:4000/api/analyze -ContentType "application/json" -Body '{"request":"We need a home page and a contact form. It should be modern. We need it ASAP."}'
```

## API

### `GET /api/health`

Returns a small health status object.

### `POST /api/analyze`

Request body:

```json
{ "request": "The original client request" }
```

Returns `requirements`, `vagueTerms`, `brief`, `checklist`, and `questions`. Invalid requests use a 4xx response. Missing AI configuration, provider failures, and invalid model output use explicit error responses; they are not converted to successful-looking results.

## Deployment outline

1. Push the project to a GitHub repository after checking that `.env` is not tracked.
2. Deploy `server` to Render as a Node web service. Use `npm install` as the build command and `npm start` as the start command. Set `GEMINI_API_KEY`, `GEMINI_MODEL`, and `CLIENT_ORIGIN` in the Render environment. Set `CLIENT_ORIGIN` to the deployed Vercel origin.
3. Deploy `client` to Vercel with the root directory set to `client`, framework preset Vite, and build command `npm run build`. Set `VITE_API_BASE_URL` to the Render service origin (for example, `https://your-service.onrender.com`) in Vercel's project environment variables, then redeploy.
4. Confirm the final URL and CORS settings with a real deployed smoke test. `CLIENT_ORIGIN` on Render must match the deployed Vercel origin.
5. Keep all API credentials in the hosting provider's server environment settings, not in GitHub or browser code.

The project has not been deployed by this repository setup. Verify the provider's current free-tier limits, model availability, official hackathon window, and disclosure requirements before relying on them.

## Team ownership proposal

- **HP Nithin Kumar:** architecture, API/UI integration, releases, and deployment coordination.
- **Amith BR:** test cases, manual QA, setup documentation, and demo runbook.
- **Ankesh Gowda:** Express API, AI provider, response validation, and server tests.
- **Atharv NS:** labeled sample requests, vague-term research, and evaluation results.
- **Basavaraja Mallikarjun Huddar:** Figma wireframes, interaction review, and responsive design feedback.
- **Mahadev Biradar:** React interface, result components, editing, checklist, and clipboard interactions.

Keep genuine individual work in reviewed commits. Disclose the AI service and reused libraries as required by the hackathon.

## Current limitations

- Analysis requires a working Gemini API key and network access.
- Vague phrase detection is a fixed, intentionally small list, not exhaustive.
- The generated brief uses exact confirmed source excerpts rather than rewriting the request, to reduce unsupported claims.
- There is no account system, database, saved project history, export integration, or automated deployment.
=======
# BriefReady
>>>>>>> 85606e96be2f28529dd137d858a91296453ec46f
