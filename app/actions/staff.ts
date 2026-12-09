'use server'

import { revalidatePath } from 'next/cache'
import { and, eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import {
  memberProfiles,
  questSubmissions,
  quests,
  redemptions,
  rewards,
  type MemberRole,
  type MemberStatus,
  type RewardCategory,
} from '@/lib/db/schema'
import { AccessError, requireActor } from '@/lib/member'
import { applyCoinChange, LedgerError } from '@/lib/ledger'
import { type ActionState, field, intField } from '@/lib/action-state'

class UserError extends Error {}

function fail(error: unknown): ActionState {
  if (
    error instanceof AccessError ||
    error instanceof UserError ||
    error instanceof LedgerError
  ) {
    return { ok: false, message: error.message }
  }
  console.error('[lounge] staff action failed', error)
  return { ok: false, message: 'Something went wrong. Please try again.' }
}

function refreshAll() {
  for (const path of [
    '/admin',
    '/dashboard',
    '/quests',
    '/rewards',
    '/leaderboard',
    '/history',
  ]) {
    revalidatePath(path)
  }
}

function decisionOf(formData: FormData) {
  const decision = formData.get('decision')
  if (decision !== 'approve' && decision !== 'reject') {
    throw new UserError('Choose approve or reject.')
  }
  return decision
}

// --- Approvals (moderators + admins) ---------------------------------------

export async function reviewSubmission(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    const staff = await requireActor('staff')
    const id = intField(formData, 'submissionId')
    const decision = decisionOf(formData)
    const reviewNote = field(formData, 'reviewNote', 500) || null
    if (!id) throw new UserError('Submission not found.')

    await db.transaction(async (tx) => {
      const [submission] = await tx
        .select({
          id: questSubmissions.id,
          userId: questSubmissions.userId,
          status: questSubmissions.status,
          coinReward: questSubmissions.coinReward,
          questTitle: quests.title,
        })
        .from(questSubmissions)
        .innerJoin(quests, eq(quests.id, questSubmissions.questId))
        .where(eq(questSubmissions.id, id))
        .for('update', { of: questSubmissions })

      if (!submission) throw new UserError('Submission not found.')
      if (submission.status !== 'pending') {
        throw new UserError('This submission was already reviewed.')
      }
      if (submission.userId === staff.id) {
        throw new UserError('You cannot review your own submission.')
      }

      await tx
        .update(questSubmissions)
        .set({
          status: decision === 'approve' ? 'approved' : 'rejected',
          reviewedBy: staff.id,
          reviewedAt: new Date(),
          reviewNote,
        })
        .where(eq(questSubmissions.id, id))

      if (decision === 'approve') {
        await applyCoinChange(tx, {
          userId: submission.userId,
          amount: submission.coinReward,
          type: 'quest_award',
          description: `Quest completed: ${submission.questTitle}`,
          actorId: staff.id,
          submissionId: submission.id,
        })
      }
    })

    refreshAll()
    return {
      ok: true,
      message:
        decision === 'approve'
          ? 'Approved. Coins awarded and recorded.'
          : 'Submission rejected.',
    }
  } catch (error) {
    return fail(error)
  }
}

export async function reviewRedemption(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    const staff = await requireActor('staff')
    const id = intField(formData, 'redemptionId')
    const decision = decisionOf(formData)
    const reviewNote = field(formData, 'reviewNote', 500) || null
    if (!id) throw new UserError('Request not found.')

    await db.transaction(async (tx) => {
      const [redemption] = await tx
        .select()
        .from(redemptions)
        .where(eq(redemptions.id, id))
        .for('update')

      if (!redemption) throw new UserError('Request not found.')
      if (redemption.status !== 'pending') {
        throw new UserError('This request was already reviewed.')
      }
      if (redemption.userId === staff.id) {
        throw new UserError('You cannot approve your own redemption.')
      }

      await tx
        .update(redemptions)
        .set({
          status: decision === 'approve' ? 'approved' : 'rejected',
          reviewedBy: staff.id,
          reviewedAt: new Date(),
          reviewNote,
        })
        .where(eq(redemptions.id, id))

      if (decision === 'approve') {
        await applyCoinChange(tx, {
          userId: redemption.userId,
          amount: -redemption.cost,
          type: 'redemption',
          description: `Redeemed: ${redemption.rewardName}`,
          actorId: staff.id,
          redemptionId: redemption.id,
        })
      }
    })

    refreshAll()
    return {
      ok: true,
      message:
        decision === 'approve'
          ? 'Approved. Coins deducted and recorded.'
          : 'Request rejected. No coins were deducted.',
    }
  } catch (error) {
    return fail(error)
  }
}

// --- Members ---------------------------------------------------------------

async function loadTarget(userId: string) {
  const [target] = await db
    .select()
    .from(memberProfiles)
    .where(eq(memberProfiles.userId, userId))
    .limit(1)
  if (!target) throw new UserError('Member not found.')
  return target
}

/** Moderators and admins: confirm a pending member's Discord VIP status. */
export async function verifyMember(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    const staff = await requireActor('staff')
    const userId = field(formData, 'userId', 100)
    const target = await loadTarget(userId)
    if (target.userId === staff.id) {
      throw new UserError('You cannot verify yourself.')
    }
    if (target.status !== 'pending') {
      throw new UserError('Only pending members can be verified.')
    }
    if (!target.discordUsername) {
      throw new UserError('This member has not added a Discord username yet.')
    }

    await db
      .update(memberProfiles)
      .set({
        status: 'active',
        discordVerifiedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(memberProfiles.userId, userId),
          eq(memberProfiles.status, 'pending'),
        ),
      )

    refreshAll()
    return { ok: true, message: 'Member verified and activated.' }
  } catch (error) {
    return fail(error)
  }
}

const STATUSES: MemberStatus[] = ['pending', 'active', 'suspended']
const ROLES: MemberRole[] = ['member', 'moderator', 'admin']

export async function setMemberAccess(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    const admin = await requireActor('admin')
    const userId = field(formData, 'userId', 100)
    const status = field(formData, 'status', 20) as MemberStatus
    const role = field(formData, 'role', 20) as MemberRole
    if (!STATUSES.includes(status) || !ROLES.includes(role)) {
      throw new UserError('Choose a valid role and status.')
    }
    const target = await loadTarget(userId)
    if (target.userId === admin.id) {
      throw new UserError('You cannot change your own role or status.')
    }

    await db
      .update(memberProfiles)
      .set({ status, role, updatedAt: new Date() })
      .where(eq(memberProfiles.userId, userId))

    refreshAll()
    return { ok: true, message: 'Member access updated.' }
  } catch (error) {
    return fail(error)
  }
}

export async function adjustBalance(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    const admin = await requireActor('admin')
    const userId = field(formData, 'userId', 100)
    const amount = intField(formData, 'amount')
    const reason = field(formData, 'reason', 200)
    if (!amount || Math.abs(amount) > 100000) {
      throw new UserError('Enter a non-zero amount up to 100,000.')
    }
    if (reason.length < 3) throw new UserError('Add a reason for the ledger.')
    await loadTarget(userId)

    await db.transaction((tx) =>
      applyCoinChange(tx, {
        userId,
        amount,
        type: 'admin_adjustment',
        description: `Adjustment: ${reason}`,
        actorId: admin.id,
      }),
    )

    refreshAll()
    return { ok: true, message: 'Balance adjusted and recorded.' }
  } catch (error) {
    return fail(error)
  }
}

// --- Catalog (admins) ------------------------------------------------------

export async function createQuest(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    const admin = await requireActor('admin')
    const title = field(formData, 'title', 120)
    const description = field(formData, 'description', 1000)
    const proofInstructions = field(formData, 'proofInstructions', 500) || null
    const coinReward = intField(formData, 'coinReward')
    if (title.length < 3 || description.length < 3) {
      throw new UserError('Add a title and description.')
    }
    if (!coinReward || coinReward < 1 || coinReward > 100000) {
      throw new UserError('Coin reward must be between 1 and 100,000.')
    }

    await db.insert(quests).values({
      title,
      description,
      proofInstructions,
      coinReward,
      createdBy: admin.id,
    })
    refreshAll()
    return { ok: true, message: 'Quest published.' }
  } catch (error) {
    return fail(error)
  }
}

export async function toggleQuest(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    await requireActor('admin')
    const id = intField(formData, 'questId')
    const active = formData.get('active') === 'true'
    if (!id) throw new UserError('Quest not found.')
    await db
      .update(quests)
      .set({ active, updatedAt: new Date() })
      .where(eq(quests.id, id))
    refreshAll()
    return { ok: true, message: active ? 'Quest live.' : 'Quest paused.' }
  } catch (error) {
    return fail(error)
  }
}

const CATEGORIES: RewardCategory[] = [
  'invitation',
  'discount',
  'upgrade',
  'add_on',
  'extra_pages',
]

export async function createReward(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    await requireActor('admin')
    const name = field(formData, 'name', 120)
    const description = field(formData, 'description', 1000)
    const category = field(formData, 'category', 20) as RewardCategory
    const cost = intField(formData, 'cost')
    if (name.length < 3 || description.length < 3) {
      throw new UserError('Add a name and description.')
    }
    if (!CATEGORIES.includes(category)) throw new UserError('Pick a category.')
    if (!cost || cost < 1 || cost > 1000000) {
      throw new UserError('Cost must be between 1 and 1,000,000 coins.')
    }

    await db.insert(rewards).values({ name, description, category, cost })
    refreshAll()
    return { ok: true, message: 'Reward added to the catalog.' }
  } catch (error) {
    return fail(error)
  }
}

export async function toggleReward(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    await requireActor('admin')
    const id = intField(formData, 'rewardId')
    const active = formData.get('active') === 'true'
    if (!id) throw new UserError('Reward not found.')
    await db
      .update(rewards)
      .set({ active, updatedAt: new Date() })
      .where(eq(rewards.id, id))
    refreshAll()
    return { ok: true, message: active ? 'Reward live.' : 'Reward hidden.' }
  } catch (error) {
    return fail(error)
  }
}
