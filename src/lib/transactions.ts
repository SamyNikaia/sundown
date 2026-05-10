import type { Prisma, TxReason } from '@prisma/client';
import { db } from './db';

export class InsufficientFundsError extends Error {
  constructor() {
    super('Insufficient funds');
    this.name = 'InsufficientFundsError';
  }
}

/**
 * Atomically debit or credit a user's gold balance.
 * - Refuses to debit below zero.
 * - Always writes a Transaction row for audit.
 * - Returns the new balance.
 *
 * Pass a transactional client (`tx`) when called inside an existing
 * Prisma `$transaction(...)` block so the balance change and any related
 * mutations (wager rows, hand updates, etc.) commit together.
 */
export async function moveGold(
  client: Prisma.TransactionClient | typeof db,
  args: { userId: string; delta: number; reason: TxReason; ref?: string },
): Promise<number> {
  const { userId, delta, reason, ref } = args;
  if (!Number.isFinite(delta) || !Number.isInteger(delta)) {
    throw new Error('delta must be a finite integer');
  }
  if (delta === 0) {
    const u = await client.user.findUnique({ where: { id: userId }, select: { gold: true } });
    return u?.gold ?? 0;
  }

  if (delta < 0) {
    const updated = await client.user.updateMany({
      where: { id: userId, gold: { gte: -delta } },
      data: { gold: { increment: delta } },
    });
    if (updated.count === 0) throw new InsufficientFundsError();
  } else {
    await client.user.update({ where: { id: userId }, data: { gold: { increment: delta } } });
  }

  await client.transaction.create({ data: { userId, delta, reason, ref: ref ?? null } });

  const u = await client.user.findUnique({ where: { id: userId }, select: { gold: true } });
  return u?.gold ?? 0;
}
