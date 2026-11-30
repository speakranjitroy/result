import { NextResponse } from 'next/server';
import { verifyCaptcha } from '@/lib/captcha';
import { db } from '@/lib/db';
import { normName, normRoll } from '@/lib/columns';

export const dynamic = 'force-dynamic';

export async function POST(req) {
  let body;
  try { body = await req.json(); } catch { return NextResponse.json({ error: 'Invalid request.' }, { status: 400 }); }
  const { roll, name, answer, token } = body || {};

  if (!normRoll(roll) || !normName(name)) {
    return NextResponse.json({ error: 'Please enter Roll Number and Candidate Name.' }, { status: 400 });
  }
  if (!(await verifyCaptcha(token, answer))) {
    return NextResponse.json({ error: 'Incorrect answer to the security check. Please try again.', captcha: true }, { status: 400 });
  }
  let rec;
  try {
    rec = await db.getResult(roll);
  } catch (e) {
    console.error('[result] lookup failed:', e?.message || e);
    return NextResponse.json({ error: 'The result server is temporarily unavailable. Please try again later.' }, { status: 503 });
  }
  if (!rec || normName(rec.name) !== normName(name)) {
    return NextResponse.json({ error: 'No result found for the given Roll Number and Candidate Name. Please check the details and try again.' }, { status: 404 });
  }
  return NextResponse.json({ result: rec });
}
