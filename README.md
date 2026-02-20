# Telco SMSC Sandbox (React + Netlify)

A deploy-ready React sandbox that mocks the SMS gateway APIs described in your `docs/` folder:

- Grameenphone CMP v3
- Banglalink Corporate BulkSMS
- Robi adaReach (latest token-based)
- Robi adaReach legacy V2 methods
- Teletalk CHUNK SMS

The app includes:

- A landing page
- Provider coverage cards
- An interactive API sandbox with request templates
- Netlify Function-backed mock routes (`/api/*`) with realistic JSON responses

## Tech Stack

- React + TypeScript + Vite
- Netlify Functions (single router function)
- Netlify redirects for `/api/*`

## Project Structure

- `src/App.tsx`: landing page + sandbox UI
- `src/apiTemplates.ts`: request presets and provider metadata
- `netlify/functions/mock-api.mjs`: mock API router + handlers
- `netlify.toml`: build config + API redirects
- `docs/`: original operator docs

## Run Locally

1. Install dependencies:

```bash
npm install
```

2. Start React UI only:

```bash
npm run dev
```

3. Start with Netlify function routing (`/api/*` works locally):

```bash
npm run dev:netlify
```

## Build

```bash
npm run build
```

## Deploy To Netlify

1. Push this repo to GitHub.
2. In Netlify, create a new site from the repo.
3. Build settings are auto-read from `netlify.toml`:
   - Build command: `npm run build`
   - Publish directory: `dist`
   - Functions directory: `netlify/functions`
4. Deploy.

After deploy, the sandbox UI and mocked API endpoints are live under your Netlify domain.

## Mocked Endpoints

All below are available via your deployed domain (for example `https://your-site.netlify.app`).

- `POST /api/gp/ecmapigw.v3`
- `POST /api/banglalink/smsapigw`
- `POST /api/robi/auth/tokens`
- `POST /api/robi/auth/token/refresh`
- `POST /api/robi/sms/send`
- `GET /api/robi/sms/status`
- `GET /api/robi/balance`
- `GET|POST /api/robi-v2/SendTextMessage`
- `GET|POST /api/robi-v2/SendTextMultiMessage`
- `GET|POST /api/robi-v2/GetMessageStatus`
- `POST /api/teletalk/jlinktbls.php`

## Notes

- Responses are deterministic in format and randomized in sample values.
- This is a sandbox/mock layer only, not a pass-through to live operator APIs.
