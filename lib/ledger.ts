import 'server-only'

import { eq } from 'drizzle-orm'
import type { Tx } from '@/lib/db'
import {
  coinTransactions,
  memberProfiles,
  type TransactionType,
} from '@/lib/db/schema'

export class LedgerError extends Error {}

/**
 * The only code path that changes a coin balance. It locks the member row,
 * updates the balance, and records the matching ledger entry inside the same
 * database transaction, so a balance can never change without a transaction.
 */
export async function applyCoinChange(
  tx: Tx,
  entry: {
    userId: string
    amount: number
    type: TransactionType
    description: string
    actorId: string
    submissionId?: number
    redemptionId?: number
  },
) {
  if (!Number.isInteger(entry.amount) || entry.amount === 0) {
    throw new LedgerError('Coin amount must be a non-zero whole number.')
  }

  const [profile] = await tx
    .select({
      balance: memberProfiles.balance,
      lifetimeEarned: memberProfiles.lifetimeEarned,
    })
    .from(memberProfiles)
    .where(eq(memberProfiles.userId, entry.userId))
    .for('update')

  if (!profile) throw new LedgerError('Member not found.')

  const balanceAfter = profile.balance + entry.amount
  if (balanceAfter < 0) {
    throw new LedgerError('This member does not have enough coins.')
  }

  await tx
    .update(memberProfiles)
    .set({
      balance: balanceAfter,
      lifetimeEarned:
        entry.amount > 0
          ? profile.lifetimeEarned + entry.amount
          : profile.lifetimeEarned,
      updatedAt: new Date(),
    })
    .where(eq(memberProfiles.userId, entry.userId))

  const [transaction] = await tx
    .insert(coinTransactions)
    .values({
      userId: entry.userId,
      amount: entry.amount,
      balanceAfter,
      type: entry.type,
      description: entry.description,
      actorId: entry.actorId,
      submissionId: entry.submissionId ?? null,
      redemptionId: entry.redemptionId ?? null,
    })
    .returning()

  return transaction
}
