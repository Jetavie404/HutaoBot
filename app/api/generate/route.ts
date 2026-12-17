import { NextRequest, NextResponse } from "next/server";
import { createHmac, randomUUID } from "node:crypto";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const issueLimit = new Map<string, { count: number; resetAt: number }>();

export async function POST(request: NextRequest) {
  const worker = process.env.HUTAOBOT_WORKER_URL?.replace(/\\/+$/, "");
  const secret = process.env.HUTAOBOT_WORKER_TOKEN;
  if (!worker || !secret) {
    return NextResponse.json({ error: "Worker HutaoBot belum dikonfigurasi di Vercel." }, { status: 503 });
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const now = Date.now();
  const current = issueLimit.get(ip);
  if (current && current.resetAt > now && current.count >= 20) {
    return NextResponse.json({ error: "Terlalu banyak permintaan. Coba lagi sebentar." }, { status: 429 });
  }
  if (!current || current.resetAt <= now) issueLimit.set(ip, { count: 1, resetAt: now + 60_000 });
  else current.count += 1;

  // Short-lived, single-use upload ticket. Media goes directly from the browser
  // to Panel-Kyamz, avoiding Vercel Functions' request-body size ceiling.
  const payload = Buffer.from(JSON.stringify({
    exp: Math.floor(now / 1000) + 300,
    nonce: randomUUID(),
    scope: "job:create"
  })).toString("base64url");
  const signature = createHmac("sha256", secret).update(payload).digest("base64url");
  return NextResponse.json({
    uploadUrl: `${worker}/api/jobs`,
    uploadToken: `${payload}.${signature}`,
    expiresIn: 300
  }, { headers: { "Cache-Control": "no-store" } });
}
