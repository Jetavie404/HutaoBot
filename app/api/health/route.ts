import { NextResponse } from "next/server";
export function GET() {
  return NextResponse.json({ name: "HutaoBot", status: "ok", service: "web", backend: "not-connected" });
}