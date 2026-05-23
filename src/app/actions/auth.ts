'use server';

import bcrypt from 'bcryptjs';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { db } from '@/lib/db';
import { isEnvAdmin } from '@/lib/auth';
import { SESSION_COOKIE, SESSION_MAX_AGE, signSession } from '@/lib/session';

const USERNAME_RE = /^[a-zA-Z0-9_]{3,20}$/;

const SignupSchema = z.object({
  username: z.string().regex(USERNAME_RE, 'Pseudo : 3–20 caractères, lettres/chiffres/underscore'),
  email: z.string().email('Email invalide'),
  password: z.string().min(8, 'Mot de passe : 8 caractères minimum'),
});

const LoginSchema = z.object({
  identifier: z.string().min(1, 'Pseudo ou email requis'),
  password: z.string().min(1, 'Mot de passe requis'),
});

export type ActionResult = { error?: string };

async function setSessionCookie(uid: string, un: string) {
  const token = await signSession({ uid, un });
  cookies().set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_MAX_AGE,
  });
}

export async function signupAction(_: ActionResult | null, form: FormData): Promise<ActionResult> {
  const parsed = SignupSchema.safeParse({
    username: form.get('username'),
    email: form.get('email'),
    password: form.get('password'),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Entrée invalide' };

  const { username, email, password } = parsed.data;
  const existing = await db.user.findFirst({
    where: { OR: [{ username }, { email: email.toLowerCase() }] },
    select: { username: true, email: true },
  });
  if (existing) {
    return {
      error:
        existing.username === username
          ? 'Ce pseudo est déjà pris'
          : 'Cet email est déjà utilisé',
    };
  }

  const passwordHash = await bcrypt.hash(password, 11);
  const user = await db.$transaction(async (tx) => {
    const u = await tx.user.create({
      data: {
        username,
        email: email.toLowerCase(),
        passwordHash,
        gold: 1000,
        role: isEnvAdmin(username) ? 'ADMIN' : 'USER',
      },
      select: { id: true, username: true },
    });
    await tx.transaction.create({
      data: { userId: u.id, delta: 1000, reason: 'SIGNUP_BONUS' },
    });
    return u;
  });

  await setSessionCookie(user.id, user.username);
  redirect('/dashboard');
}

export async function loginAction(_: ActionResult | null, form: FormData): Promise<ActionResult> {
  const parsed = LoginSchema.safeParse({
    identifier: form.get('identifier'),
    password: form.get('password'),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Entrée invalide' };

  const { identifier, password } = parsed.data;
  const user = await db.user.findFirst({
    where: identifier.includes('@')
      ? { email: identifier.toLowerCase() }
      : { username: identifier },
    select: { id: true, username: true, passwordHash: true },
  });
  if (!user) return { error: 'Identifiants invalides' };

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return { error: 'Identifiants invalides' };

  await setSessionCookie(user.id, user.username);
  redirect('/dashboard');
}

export async function logoutAction(): Promise<void> {
  cookies().delete(SESSION_COOKIE);
  redirect('/login');
}
