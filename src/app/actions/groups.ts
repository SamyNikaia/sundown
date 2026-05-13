'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { db } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { joinCode } from '@/lib/codes';

const CreateSchema = z.object({
  name: z.string().min(2, 'Nom : 2 caractères minimum').max(40, 'Nom : 40 caractères max'),
});

const JoinSchema = z.object({
  code: z.string().trim().toUpperCase().min(4).max(12),
});

export type ActionResult = { error?: string };

export async function createGroupAction(
  _: ActionResult | null,
  form: FormData,
): Promise<ActionResult> {
  const me = await requireUser();
  const parsed = CreateSchema.safeParse({ name: form.get('name') });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Entrée invalide' };

  let code = joinCode();
  for (let i = 0; i < 5; i++) {
    const clash = await db.group.findUnique({ where: { joinCode: code }, select: { id: true } });
    if (!clash) break;
    code = joinCode();
  }

  const group = await db.group.create({
    data: {
      name: parsed.data.name.trim(),
      ownerId: me.id,
      joinCode: code,
      members: { create: { userId: me.id } },
    },
    select: { id: true },
  });

  revalidatePath('/groups');
  redirect(`/groups/${group.id}`);
}

export async function joinGroupAction(
  _: ActionResult | null,
  form: FormData,
): Promise<ActionResult> {
  const me = await requireUser();
  const parsed = JoinSchema.safeParse({ code: form.get('code') });
  if (!parsed.success) return { error: 'Code invalide' };

  const group = await db.group.findUnique({
    where: { joinCode: parsed.data.code },
    select: { id: true, members: { where: { userId: me.id }, select: { userId: true } } },
  });
  if (!group) return { error: 'Aucun cercle ne correspond à ce code' };

  if (group.members.length === 0) {
    await db.groupMember.create({ data: { groupId: group.id, userId: me.id } });
  }

  revalidatePath('/groups');
  redirect(`/groups/${group.id}`);
}
