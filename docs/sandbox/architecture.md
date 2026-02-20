# Architecture

## Overview

The repository is split into two primary runtime surfaces:

1. React frontend (Vite)
2. Netlify function-based mock API router

The frontend is feature-modular and operator-agnostic. Operator-specific request examples are data-driven through a template catalog.

## Frontend Structure

```text
src/
  app/
    App.tsx
    styles/
  features/
    landing/
      components/
    sandbox/
      components/
      data/
      hooks/
      services/
      utils/
      types.ts
  shared/
    utils/
```

### Module Responsibilities

- `app/`
Composition root and global styling.

- `features/landing/`
Landing page sections: hero, provider coverage, documentation cards.

- `features/sandbox/data/`
Static source of request templates and provider summaries.

- `features/sandbox/hooks/`
State and workflow orchestration (`useMockApiSandbox`).

- `features/sandbox/services/`
Network execution layer (`executeTemplateRequest`).

- `features/sandbox/components/`
UI composition (request editor, response panel, route map).

- `shared/utils/`
Reusable utilities (e.g., generic `groupBy`).

## Mock API Layer

- Entrypoint: `netlify/functions/mock-api.mjs`
- Redirect rule in `netlify.toml` maps all `/api/*` traffic to the function.
- Internally dispatches by `route` query parameter.

### Route Dispatch Pattern

1. Parse `route` from query string.
2. Parse body and query payloads.
3. Route to provider-specific handler branch.
4. Return normalized JSON payload with CORS headers.

## Request Flow

1. User selects a template in the UI.
2. Hook initializes editable endpoint/headers/body state.
3. User submits request.
4. Service executes `fetch` call.
5. Hook stores response status and payload for display.

## Deployment Topology

- Frontend static assets are built into `dist/`.
- Netlify serves static assets and executes functions in `netlify/functions`.
- SPA fallback redirect sends unknown frontend routes to `index.html`.
