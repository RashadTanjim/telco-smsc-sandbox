# Sandbox Runbook

## Prerequisites

- Node.js 20+ (Node 22 recommended)
- npm 10+

## Local Setup

```bash
npm install
```

## Development Commands

- Frontend only (Vite dev server):

```bash
npm run dev
```

- Full local Netlify emulation (recommended for `/api/*`):

```bash
npm run dev:netlify
```

## Quality Gates

- Lint:

```bash
npm run lint
```

- Production build:

```bash
npm run build
```

## Netlify Deployment

Configuration comes from `netlify.toml`:

- Build command: `npm run build`
- Publish directory: `dist`
- Functions directory: `netlify/functions`

Deployment steps:

1. Push to GitHub.
2. Connect repo in Netlify.
3. Confirm build settings from `netlify.toml`.
4. Trigger deploy.

## Troubleshooting

### `404` from `/api/...`

- Confirm app is running via `npm run dev:netlify`, not only `npm run dev`.
- Check `netlify.toml` redirects are present.

### `401 Unauthorized` on Robi routes

- Ensure `Authorization` header is set to `Bearer <token>`.
- Refresh token if mock token intentionally uses expired marker.

### Build failures

- Run `npm install` again to restore dependencies.
- Clear stale dependencies if needed:

```bash
rm -rf node_modules package-lock.json
npm install
```
