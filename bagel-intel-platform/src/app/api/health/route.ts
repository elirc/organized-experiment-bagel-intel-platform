import { NextResponse } from "next/server";
import { ensureAppData, getCities } from "@/lib/data";

export function GET() {
  ensureAppData();
  const cityCount = getCities().length;
  return NextResponse.json({ ok: true, cityCount, timestamp: new Date().toISOString() });
}

