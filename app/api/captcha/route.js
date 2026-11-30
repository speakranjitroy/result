import { NextResponse } from 'next/server';
import { newCaptcha } from '@/lib/captcha';

export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json(await newCaptcha(), { headers: { 'Cache-Control': 'no-store' } });
}
