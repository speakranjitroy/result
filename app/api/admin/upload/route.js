import { NextResponse } from 'next/server';
import { db, cleanRecord } from '@/lib/db';

export async function POST(req) {
  const { records } = await req.json().catch(() => ({}));
  if (!Array.isArray(records) || records.length === 0) return NextResponse.json({ error: 'No records.' }, { status: 400 });
  if (records.length > 1000) return NextResponse.json({ error: 'Send at most 1000 records per request.' }, { status: 400 });
  const clean = records.map(cleanRecord).filter((r) => r.rollNo && r.name);
  const n = await db.upsertMany(clean);
  return NextResponse.json({ ok: true, saved: n });
}
