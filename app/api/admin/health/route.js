import { NextResponse } from 'next/server';
import { checkDatabase } from '@/lib/db';

export const dynamic = 'force-dynamic';

// Admin-only (protected by middleware). Shows whether the database connection works.
export async function GET() {
  return NextResponse.json(await checkDatabase());
}
