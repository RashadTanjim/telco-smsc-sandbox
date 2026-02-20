# Telco SMSC Sandbox

Enterprise-structured React + Netlify mock platform for testing telecom SMS API integrations before going live with operator credentials.

## What This Project Provides

- Landing page with operator coverage overview.
- Interactive API sandbox (request template picker + editable payload/headers + live response panel).
- Mocked operator APIs using Netlify Functions.
- Production-ready deployment configuration for Netlify.
- Repository documentation for architecture, API contracts, and run operations.

## Operator API Coverage

Supported providers:

- Grameenphone (CMP v3)
- Banglalink (Corporate BulkSMS)
- Robi adaReach (latest token-based API)
- Robi adaReach (legacy V2 style endpoints)
- Teletalk (CHUNK SMS)
- United States Telco SMSC (mock API suite)

## High-Level Architecture

```text
React (Vite) SPA
  -> /api/* calls
     -> Netlify redirect
        -> /.netlify/functions/mock-api?route=:splat
           -> provider-specific mock response
```

Frontend source is feature-oriented:

```text
src/
  app/
  features/
    landing/
    sandbox/
  shared/
```

## Quick Start

### 1. Install

```bash
npm install
```

### 2. Run Frontend Only

```bash
npm run dev
```

### 3. Run With Netlify Functions (recommended)

```bash
npm run dev:netlify
```

## Scripts

- `npm run dev`: Start Vite dev server.
- `npm run dev:netlify`: Run Netlify local dev (includes function routing).
- `npm run lint`: Lint source code.
- `npm run build`: Type-check and build production assets.
- `npm run preview`: Preview Vite production build locally.

## Mock Endpoints

### GP

- `POST /api/gp/ecmapigw.v3`

### Banglalink

- `POST /api/banglalink/smsapigw`

### Robi (Latest)

- `POST /api/robi/auth/tokens`
- `POST /api/robi/auth/token/refresh`
- `POST /api/robi/sms/send`
- `GET /api/robi/sms/status`
- `GET /api/robi/balance`

### Robi (Legacy V2)

- `GET|POST /api/robi-v2/SendTextMessage`
- `GET|POST /api/robi-v2/SendTextMultiMessage`
- `GET|POST /api/robi-v2/GetMessageStatus`

### Teletalk

- `POST /api/teletalk/jlinktbls.php`

### United States Telco SMSC (Mock)

- `POST /api/us-smsc/v1/auth/token`
- `POST /api/us-smsc/v1/messages/send`
- `GET /api/us-smsc/v1/messages/status`
- `GET /api/us-smsc/v1/accounts/balance`

## Documentation Pack

- `docs/sandbox/README.md`
- `docs/sandbox/api-reference.md`
- `docs/sandbox/architecture.md`
- `docs/sandbox/runbook.md`

## Deployment (Netlify)

`netlify.toml` already defines:

- Build command: `npm run build`
- Publish directory: `dist`
- Function directory: `netlify/functions`
- API redirect and SPA fallback redirect

Deployment steps:

1. Push this repository to GitHub.
2. Connect repository in Netlify.
3. Confirm settings detected from `netlify.toml`.
4. Deploy.

## Notes

- This repository is a mock/sandbox implementation, not a production SMS sender.
- Operator sample credentials in templates are placeholders from documentation examples.
