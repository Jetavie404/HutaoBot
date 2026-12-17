import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_AUDIO = 30 * 1024 * 1024;
const MAX_VISUAL = 20 * 1024 * 1024;
const allowedStyles = new Set(["pas", "crop", "blur", "disc", "pulse", "wave"]);

export async function POST(request: NextRequest) {
  const worker = process.env.HUTAOBOT_WORKER_URL?.replace(/\/+$/, "");
  const token = process.env.HUTAOBOT_WORKER_TOKEN;
  if (!worker || !token) {
    return NextResponse.json(
      { error: "Worker HutaoBot belum dikonfigurasi. Admin perlu mengatur HUTAOBOT_WORKER_URL dan HUTAOBOT_WORKER_TOKEN." },
      { status: 503 }
    );
  }

  try {
    const incoming = await request.formData();
    const audio = incoming.get("audio");
    const visual = incoming.get("visual");
    if (!(audio instanceof File) || !(visual instanceof File)) {
      return NextResponse.json({ error: "File audio dan media visual wajib dipilih." }, { status: 400 });
    }
    if (audio.size < 1 || audio.size > MAX_AUDIO) {
      return NextResponse.json({ error: "Ukuran audio harus di bawah 30 MB." }, { status: 413 });
    }
    if (visual.size < 1 || visual.size > MAX_VISUAL) {
      return NextResponse.json({ error: "Ukuran visual harus di bawah 20 MB." }, { status: 413 });
    }
    const style = String(incoming.get("style") || "pas");
    if (!allowedStyles.has(style)) {
      return NextResponse.json({ error: "Gaya sticker tidak valid." }, { status: 400 });
    }

    const forwarded = new FormData();
    forwarded.append("audio", audio, audio.name);
    forwarded.append("visual", visual, visual.name);
    for (const key of ["style", "packname", "author", "duration", "fps", "quality", "volume", "fade", "static"]) {
      const value = incoming.get(key);
      if (typeof value === "string") forwarded.append(key, value);
    }

    const upstream = await fetch(`${worker}/api/jobs`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: forwarded,
      cache: "no-store",
      signal: AbortSignal.timeout(120_000),
    });
    const payload = await upstream.json().catch(() => ({}));
    return NextResponse.json(payload, { status: upstream.status });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Worker tidak dapat dijangkau.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
