'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { db } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { InsufficientFundsError, moveGold } from '@/lib/transactions';

export type ActionResult = { error?: string; ok?: boolean };

const Schema = z.object({
  targetUserId: z.string().min(1, 'Cible requise'),
  delta: z.coerce.number().int('Doit être un entier').refine((n) => n !== 0, 'Montant non nul requis'),
});

export async function adminAdjustGoldAction(
  _: ActionResult | null,
  form: FormData,
): Promise<ActionResult> {
  const me = await requireAdmin();
  const parsed = Schema.safeParse({
    targetUserId: form.get('targetUserId'),
    delta: form.get('delta'),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Entrée invalide' };

  const { targetUserId, delta } = parsed.data;
  const target = await db.user.findUnique({
    where: { id: targetUserId },
    select: { id: true, username: true },
  });
  if (!target) return { error: 'Utilisateur introuvable' };

  try {
    await moveGold(db, {
      userId: target.id,
      delta,
      reason: 'ADMIN_ADJUST',
      ref: me.id,
    });
  } catch (e) {
    if (e instanceof InsufficientFundsError) {
      return { error: 'Solde insuffisant pour ce débit' };
    }
    throw e;
  }

  revalidatePath('/admin');
  revalidatePath('/dashboard');
  return { ok: true };
}
