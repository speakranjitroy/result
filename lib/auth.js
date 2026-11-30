import { hmac, safeEqual } from './crypto';

export const SESSION_COOKIE = 'admin_session';
const MAX_AGE = 60 * 60 * 12; // 12 hours

function secret() {
  return process.env.SESSION_SECRET || 'dev-session-secret-change-me';
}

export async function createSession() {
  const exp = Math.floor(Date.now() / 1000) + MAX_AGE;
  return { value: `${exp}.${await hmac(secret(), `admin.${exp}`)}`, maxAge: MAX_AGE };
}

export async function verifySession(value) {
  if (!value) return false;
  const [exp, sig] = String(value).split('.');
  if (!exp || !sig || Number(exp) < Date.now() / 1000) return false;
  return safeEqual(sig, await hmac(secret(), `admin.${exp}`));
}

export function checkPassword(pw) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return false;
  return safeEqual(String(pw ?? ''), expected);
}
