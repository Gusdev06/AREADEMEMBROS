import crypto from 'node:crypto';
import { cookies } from 'next/headers';

const COOKIE_NAME = 'gg_session';
const MAX_AGE_SECONDS = 60 * 60 * 24 * 30; // 30 days

function getSecret(): string {
  const s = process.env.SESSION_SECRET;
  if (!s) throw new Error('SESSION_SECRET env var is required.');
  return s;
}

function sign(email: string): string {
  return crypto.createHmac('sha256', getSecret()).update(email).digest('hex');
}

function encode(email: string): string {
  return `${Buffer.from(email).toString('base64url')}.${sign(email)}`;
}

function decode(token: string): string | null {
  const [b64, sig] = token.split('.');
  if (!b64 || !sig) return null;
  let email: string;
  try {
    email = Buffer.from(b64, 'base64url').toString('utf8');
  } catch {
    return null;
  }
  const expected = sign(email);
  try {
    const ok = crypto.timingSafeEqual(Buffer.from(sig, 'hex'), Buffer.from(expected, 'hex'));
    return ok ? email : null;
  } catch {
    return null;
  }
}

export async function setSessionCookie(email: string): Promise<void> {
  const store = await cookies();
  store.set(COOKIE_NAME, encode(email.toLowerCase()), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: MAX_AGE_SECONDS,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const store = await cookies();
  store.set(COOKIE_NAME, '', { httpOnly: true, path: '/', maxAge: 0 });
}

export async function getSessionEmail(): Promise<string | null> {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (!token) return null;
  return decode(token);
}

// Edge/proxy-safe variant: takes the cookie value directly (no `cookies()`).
export function readSessionEmail(token: string | undefined): string | null {
  if (!token) return null;
  return decode(token);
}

export const SESSION_COOKIE_NAME = COOKIE_NAME;
