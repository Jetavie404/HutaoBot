import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const worker = process.env.HUTAOBOT_WORKER_URL?.replace(/\/+$/, "");
  const token = process.env.HUTAOBOT_WORKER_TOKEN;
  if (!worker || !token) {
    return NextResponse.json({ error: "Worker HutaoBot belum dikonfigurasi." }, { status: 503 });
  }
  const { id } = await context.params;
  if (!/^[a-zA-Z0-9_-]{1,100}$/.test(id)) {
    return NextResponse.json({ error: "ID pekerjaan tidak valid." }, { status: 400 });
  }
  try {
    const upstream = await fetch(`${worker}/api/jobs/${encodeURIComponent(id)}`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
    });
    const payload = await upstream.json().catch(() => ({}));
    return NextResponse.json(payload, { status: upstream.status });
  } catch {
    return NextResponse.json({ error: "Worker tidak dapat dijangkau." }, { status: 502 });
  }
}
