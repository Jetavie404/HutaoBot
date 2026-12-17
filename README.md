# HutaoBot Web

Website frontend HutaoBot — Next.js App Router.

## Development
```bash
npm install
npm run dev
```

## Deploy
Import this repository into Vercel. Framework preset: Next.js.

## Current status
- Public landing page and responsive sticker studio UI.
- Media type selector and local file selection/drag-and-drop.
- Security response headers baseline.
- Health endpoint at `/api/health`.
- Media conversion, queue, storage, admin authentication, ad management, and WhatsApp worker are not connected yet.

Never expose API secrets or WhatsApp session credentials in frontend environment variables prefixed with `NEXT_PUBLIC_`.
