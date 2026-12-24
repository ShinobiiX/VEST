# VEST — Vinci's Estate

A Vite, React, and TypeScript website for the VEST real estate protocol and conceptual property marketplace.

## Local development

Requirements: Node.js 20 or newer and npm.

```bash
npm install
npm run dev
```

Create `.env.local` from `.env.example` for enquiry email delivery. Keep the Brevo API key server-side; do not add a `VITE_` prefix to secret values.

## Build

```bash
npm run build
npm run preview
```

## Deployment

The repository includes `vercel.json` rewrites for the single-page app and serverless API routes in `api/`. Configure `BREVO_API_KEY`, `BREVO_SENDER_EMAIL`, `BREVO_SENDER_NAME`, and `VEST_NOTIFICATION_EMAIL` in the hosting provider's environment settings. The `.env.local` file is ignored by Git.

## Project layout

- `src/` — React application, sections, pages, and data
- `public/assets/` — images and static assets
- `public/assets/imported/` — renamed images imported from the project root
- `docs/reference/` — standalone design reference HTML
- `api/` — serverless enquiry endpoints
- `vercel.json` — SPA route rewrites
