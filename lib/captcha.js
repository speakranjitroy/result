import { hmac, safeEqual, randomHex } from './crypto';

const TTL = 10 * 60; // 10 minutes

function secret() {
  return process.env.CAPTCHA_SECRET || 'dev-captcha-secret-change-me';
}

// Token does not reveal the answer: it is an HMAC over answer+expiry+nonce.
export async function newCaptcha() {
  const a = 10 + Math.floor(Math.random() * 90);
  const b = 10 + Math.floor(Math.random() * 90);
  const exp = Math.floor(Date.now() / 1000) + TTL;
  const nonce = randomHex(8);
  const sig = await hmac(secret(), `${a + b}.${exp}.${nonce}`);
  return { a, b, token: `${exp}.${nonce}.${sig}` };
}

export async function verifyCaptcha(token, answer) {
  const [exp, nonce, sig] = String(token ?? '').split('.');
  if (!exp || !nonce || !sig || Number(exp) < Date.now() / 1000) return false;
  const ans = String(answer ?? '').trim();
  if (!/^\d{1,4}$/.test(ans)) return false;
  return safeEqual(sig, await hmac(secret(), `${Number(ans)}.${exp}.${nonce}`));
}
