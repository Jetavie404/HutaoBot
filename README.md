# HutaoBot

Next.js frontend for HutaoBot Sticker Studio.

## StcAudio worker integration

The StcAudio page submits audio, visual, style, packname, author, duration, fps, quality, volume, and fade as multipart form data to the same-origin route:

- `POST /api/generate` — validates upload sizes and forwards the job to `HUTAOBOT_WORKER_URL/api/jobs`.
- `GET /api/jobs/:id` — securely proxies job status to the worker.

Configure these variables in Vercel (and local `.env.local`):

- `HUTAOBOT_WORKER_URL` — base URL of the HutaoBot worker service.
- `HUTAOBOT_WORKER_TOKEN` — long random shared secret. Do not prefix it with `NEXT_PUBLIC_`.

The worker must accept Bearer authentication and multipart `POST /api/jobs`, returning a job ID as `{ "jobId": "..." }` (or `{ "id": "..." }`). It must expose `GET /api/jobs/:id` and return a job with `status`, optional `progress`, `message`, `error`, and optional `resultUrl`. Terminal statuses: `completed`, `success`, `sent`, `failed`, `error`, or `cancelled`.

Supported style IDs: `pas`, `crop`, `blur`, `disc`, `pulse`, `wave`. The worker is responsible for validating media again, generating the WhatsApp audio sticker, and sending it only to the owner-configured WhatsApp Channel. The channel JID must never be accepted from public form input.

Current frontend upload limits: audio 30 MB; visual 20 MB. The UI requires both audio and visual media. GIF/video expose only the two supported top styles; still images expose the full style list.

## Development

```bash
npm install
npm run dev
```
