'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { db } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { InsufficientFundsError, moveGold } from '@/lib/transactions';

export type ActionResult = { error?: string };

const CreateBetSchema = z.object({
  groupId: z.string().min(1),
  title: z.string().min(4, 'Titre : 4 caractères minimum').max(140),
  description: z.string().max(500).optional(),
  options: z.array(z.string().min(1).max(40)).min(2, 'Au moins deux options').max(8, 'Au plus huit options'),
  closesAt: z.string().min(1, 'Date de clôture requise'),
});

export async function createBetAction(
  _: ActionResult | null,
  form: FormData,
): Promise<ActionResult> {
  const me = await requireUser();
  const optionsRaw = form.getAll('option').map((v) => String(v).trim()).filter(Boolean);

  const parsed = CreateBetSchema.safeParse({
    groupId: form.get('groupId'),
    title: form.get('title'),
    description: (form.get('description') ?? '') || undefined,
    options: optionsRaw,
    closesAt: form.get('closesAt'),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Entrée invalide' };

  const { groupId, title, description, options, closesAt } = parsed.data;
  const closes = new Date(closesAt);
  if (Number.isNaN(closes.getTime())) return { error: 'Date de clôture invalide' };
  if (closes.getTime() < Date.now() + 60_000) return { error: 'La clôture doit être dans le futur' };

  const member = await db.groupMember.findUnique({
    where: { groupId_userId: { groupId, userId: me.id } },
    select: { groupId: true },
  });
  if (!member) return { error: 'Tu ne fais pas partie de ce cercle' };

  const bet = await db.bet.create({
    data: {
      title: title.trim(),
      description: description?.trim() || null,
      groupId,
      createdById: me.id,
      isPublic: false,
      closesAt: closes,
      options: { create: options.map((label, i) => ({ label, position: i })) },
    },
    select: { id: true },
  });

  revalidatePath(`/groups/${groupId}`);
  redirect(`/bets/${bet.id}`);
}

const WagerSchema = z.object({
  betId: z.string().min(1),
  optionId: z.string().min(1),
  amount: z.coerce.number().int().positive('La mise doit être positive').max(1_000_000),
});

export async function wagerAction(
  _: ActionResult | null,
  form: FormData,
): Promise<ActionResult> {
  const me = await requireUser();
  const parsed = WagerSchema.safeParse({
    betId: form.get('betId'),
    optionId: form.get('optionId'),
    amount: form.get('amount'),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Entrée invalide' };

  const { betId, optionId, amount } = parsed.data;

  const bet = await db.bet.findUnique({
    where: { id: betId },
    select: {
      id: true, status: true, closesAt: true, groupId: true, isPublic: true,
      options: { where: { id: optionId }, select: { id: true } },
    },
  });
  if (!bet) return { error: 'Pari introuvable' };
  if (bet.status !== 'OPEN') return { error: 'Le pari est clos' };
  if (bet.closesAt.getTime() < Date.now()) return { error: 'La clôture est passée' };
  if (bet.options.length === 0) return { error: 'Option invalide' };

  if (!bet.isPublic && bet.groupId) {
    const member = await db.groupMember.findUnique({
      where: { groupId_userId: { groupId: bet.groupId, userId: me.id } },
      select: { groupId: true },
    });
    if (!member) return { error: 'Tu ne fais pas partie de ce cercle' };
  }

  try {
    await db.$transaction(async (tx) => {
      const wager = await tx.wager.create({
        data: { betId, optionId, userId: me.id, amount },
        select: { id: true },
      });
      await moveGold(tx, {
        userId: me.id,
        delta: -amount,
        reason: 'WAGER_DEBIT',
        ref: wager.id,
      });
    });
  } catch (e) {
    if (e instanceof InsufficientFundsError) return { error: 'Solde insuffisant' };
    throw e;
  }

  revalidatePath(`/bets/${betId}`);
  return {};
}

const SettleSchema = z.object({
  betId: z.string().min(1),
  optionId: z.string().min(1),
});

export async function settleBetAction(
  _: ActionResult | null,
  form: FormData,
): Promise<ActionResult> {
  const me = await requireUser();
  const parsed = SettleSchema.safeParse({
    betId: form.get('betId'),
    optionId: form.get('optionId'),
  });
  if (!parsed.success) return { error: 'Entrée invalide' };

  const { betId, optionId } = parsed.data;

  const bet = await db.bet.findUnique({
    where: { id: betId },
    select: {
      id: true, status: true, createdById: true, isPublic: true,
      group: { select: { ownerId: true } },
      options: { select: { id: true } },
      wagers: { select: { id: true, userId: true, optionId: true, amount: true } },
    },
  });
  if (!bet) return { error: 'Pari introuvable' };
  if (bet.status === 'RESOLVED' || bet.status === 'CANCELED') {
    return { error: 'Déjà réglé' };
  }

  const canResolve =
    bet.createdById === me.id || bet.group?.ownerId === me.id;
  if (!canResolve) return { error: 'Seul le créateur ou le propriétaire du cercle peut trancher' };

  if (!bet.options.some((o) => o.id === optionId)) return { error: 'Option invalide' };

  const winners = bet.wagers.filter((w) => w.optionId === optionId);
  const total = bet.wagers.reduce((s, w) => s + w.amount, 0);
  const winningPool = winners.reduce((s, w) => s + w.amount, 0);

  await db.$transaction(async (tx) => {
    if (winners.length === 0 || winningPool === 0) {
      // refund everyone
      for (const w of bet.wagers) {
        await moveGold(tx, {
          userId: w.userId,
          delta: w.amount,
          reason: 'WAGER_REFUND',
          ref: w.id,
        });
        await tx.wager.update({ where: { id: w.id }, data: { payout: w.amount } });
      }
    } else {
      // pro-rata distribution of the whole pool to winners
      let distributed = 0;
      const last = winners.length - 1;
      for (let i = 0; i < winners.length; i++) {
        const w = winners[i];
        const share = i === last
          ? total - distributed
          : Math.floor((w.amount / winningPool) * total);
        distributed += share;
        await moveGold(tx, {
          userId: w.userId,
          delta: share,
          reason: 'WAGER_PAYOUT',
          ref: w.id,
        });
        await tx.wager.update({ where: { id: w.id }, data: { payout: share } });
      }
      // losers' payouts stay null (lost entire stake)
    }

    await tx.bet.update({
      where: { id: betId },
      data: { status: 'RESOLVED', resolvedAt: new Date(), resolvedOptionId: optionId },
    });
  });

  revalidatePath(`/bets/${betId}`);
  return {};
}
