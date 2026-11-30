import { NextResponse } from 'next/server';
import { db, cleanRecord } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  const list = await db.listResults();
  list.sort((a, b) => String(a.rollNo).localeCompare(String(b.rollNo), undefined, { numeric: true }));
  return NextResponse.json({ results: list });
}

// Save one record (manual entry / edit). If originalRoll differs, the old record is removed.
export async function POST(req) {
  const { record, originalRoll } = await req.json().catch(() => ({}));
  const rec = cleanRecord(record);
  if (!rec.rollNo || !rec.name) return NextResponse.json({ error: 'Roll No and Name are required.' }, { status: 400 });
  await db.upsertMany([rec]);
  if (originalRoll && String(originalRoll).trim() !== rec.rollNo) await db.deleteResult(originalRoll);
  return NextResponse.json({ ok: true, record: rec });
}

export async function DELETE(req) {
  const { searchParams } = new URL(req.url);
  if (searchParams.get('all') === 'yes') {
    const n = await db.deleteAll();
    return NextResponse.json({ ok: true, deleted: n });
  }
  const roll = searchParams.get('roll');
  if (!roll) return NextResponse.json({ error: 'roll is required' }, { status: 400 });
  await db.deleteResult(roll);
  return NextResponse.json({ ok: true });
}
