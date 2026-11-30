import { NextResponse } from 'next/server';
import { db, sanitizeSettings } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json({ settings: await db.getSettings() });
}

export async function POST(req) {
  const body = await req.json().catch(() => ({}));
  await db.saveSettings(sanitizeSettings(body));
  return NextResponse.json({ ok: true, settings: await db.getSettings() });
}
