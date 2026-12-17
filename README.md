# HutaoBot

Next.js frontend for HutaoBot Sticker Studio.

## StcAudio + Panel-Kyamz Worker

StcAudio uses the existing RoxyLabs MD WhatsApp connection. FFmpeg conversion runs in the HutaoBot Worker managed by Panel-Kyamz; the Worker sends the finished WebP + OGG media to a private loopback bridge inside the RoxyLabs bot process. The WhatsApp Channel JID is read only from `global.idch` in the bot configuration and is never accepted from browser input.

Flow:

1. Browser requests a short-lived, single-use upload ticket from `POST /api/generate`.
2. Browser uploads audio + visual directly to the Railway Panel-Kyamz gateway. Large files do not pass through a Vercel Function body.
3. Panel-Kyamz authenticates the ticket and forwards the multipart job to its private Worker.
4. Worker serially converts audio/video with FFmpeg and asks the local RoxyLabs bridge to send the result to the configured WhatsApp Channel.
5. Browser polls `GET /api/jobs/:id` through the Vercel API route.

### Vercel environment variables

Set these in Vercel Project Settings → Environment Variables:

- `HUTAOBOT_WORKER_URL` — the `workerUrl` returned by the authenticated Panel endpoint `/api/hutaobot/config` (example shape: `https://your-panel.up.railway.app/api/hutaobot`).
- `HUTAOBOT_WORKER_TOKEN` — the `token` returned by the same endpoint. Keep it server-only; never use a `NEXT_PUBLIC_` prefix.

Redeploy the Vercel project after setting or changing variables.

### Railway / Panel-Kyamz configuration

- Deploy the latest Panel-Kyamz `main` branch.
- Set `HUTAOBOT_WEB_ORIGIN` in Railway to the exact Vercel site origin, including `https://` and without a trailing slash (for example `https://hutaobot.vercel.app`). For multiple approved origins, separate exact origins with commas.
- Create or repair the HutaoBot Worker in Panel-Kyamz and start it.
- Open `https://your-panel-domain/api/hutaobot/config` while logged in to the Panel. Copy `workerUrl` and `token` into the Vercel variables above.
- Upload the updated RoxyLabs bot bundle and restart the existing bot Server. Keep its existing WhatsApp session, database, and config files.

The Panel gateway exposes only authenticated job endpoints. The Worker and WhatsApp bridge remain bound to `127.0.0.1`; do not expose their ports publicly and do not create another Railway service.

### Job API contract

- `POST /api/generate` — issues a short-lived, single-use upload ticket; it does not receive media bytes.
- Browser `POST {HUTAOBOT_WORKER_URL}/api/jobs` — multipart `audio`, `visual`, `style`, `packname`, `author`, `duration`, `fps`, `quality`, `volume`, `fade`.
- `GET /api/jobs/:id` — securely proxies job status to Panel-Kyamz.

Terminal statuses: `sent`, `failed`. Upload limits: audio 30 MB; visual 20 MB; combined request is capped by the Panel gateway. The Worker uses a serial queue to reduce memory pressure on small VPS/container plans.

Supported style IDs: `pas`, `crop`, `blur`, `disc`, `pulse`, `wave`. The WhatsApp Channel destination is owner-configured in the bot; public form input cannot change it.

## Development

```bash
npm install
npm run dev
```
