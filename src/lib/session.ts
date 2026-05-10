import { SignJWT, jwtVerify } from 'jose';

const SECRET = new TextEncoder().encode(
  process.env.SESSION_SECRET ??
    (() => {
      throw new Error('SESSION_SECRET is required');
    })(),
);
const ALG = 'HS256';
const COOKIE = 'sundown_session';
const MAX_AGE_SECONDS = 60 * 60 * 24 * 14;

export type SessionPayload = { uid: string; un: string };

export async function signSession(payload: SessionPayload): Promise<string> {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: ALG })
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE_SECONDS}s`)
    .sign(SECRET);
}

export async function verifySession(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, SECRET, { algorithms: [ALG] });
    if (typeof payload.uid !== 'string' || typeof payload.un !== 'string') return null;
    return { uid: payload.uid, un: payload.un };
  } catch {
    return null;
  }
}

export const SESSION_COOKIE = COOKIE;
export const SESSION_MAX_AGE = MAX_AGE_SECONDS;
