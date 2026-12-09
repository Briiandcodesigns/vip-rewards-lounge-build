'use server'

import { revalidatePath } from 'next/cache'
import { and, eq, sql } from 'drizzle-orm'
import { db } from '@/lib/db'
import {
  memberProfiles,
  questSubmissions,
  quests,
  redemptions,
  rewards,
} from '@/lib/db/schema'
import { AccessError, requireActor } from '@/lib/member'
import {
  type ActionState,
  field,
  intField,
  optionalUrl,
} from '@/lib/action-state'

class UserError extends Error {}

function fail(error: unknown): ActionState {
  if (error instanceof AccessError || error instanceof UserError) {
    return { ok: false, message: error.message }
  }
  console.error('[lounge] member action failed', error)
  return { ok: false, message: 'Something went wrong. Please try again.' }
}

export async function submitQuest(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    const member = await requireActor('active')
    const questId = intField(formData, 'questId')
    const proof = field(formData, 'proof', 2000)
    const proofUrl = optionalUrl(field(formData, 'proofUrl', 500))

    if (!questId) throw new UserError('Choose a quest.')
    if (proof.length < 3) throw new UserError('Describe how you completed it.')
    if (proofUrl === undefined) {
      throw new UserError('The proof link must be a valid http(s) URL.')
    }

    await db.transaction(async (tx) => {
      const [quest] = await tx
        .select()
        .from(quests)
        .where(and(eq(quests.id, questId), eq(quests.active, true)))
        .limit(1)
      if (!quest) throw new UserError('That quest is no longer available.')

      const [pending] = await tx
        .select({ id: questSubmissions.id })
        .from(questSubmissions)
        .where(
          and(
            eq(questSubmissions.questId, questId),
            eq(questSubmissions.userId, member.id),
            eq(questSubmissions.status, 'pending'),
          ),
        )
        .limit(1)
      if (pending) {
        throw new UserError('You already have a submission awaiting review.')
      }

      await tx.insert(questSubmissions).values({
        questId,
        userId: member.id,
        proof,
        proofUrl,
        coinReward: quest.coinReward,
      })
    })

    revalidatePath('/quests')
    revalidatePath('/admin')
    return { ok: true, message: 'Proof submitted. A moderator will review it.' }
  } catch (error) {
    return fail(error)
  }
}

export async function requestRedemption(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    const member = await requireActor('active')
    const rewardId = intField(formData, 'rewardId')
    const memberNote = field(formData, 'memberNote', 500) || null
    if (!rewardId) throw new UserError('Choose a reward.')

    await db.transaction(async (tx) => {
      const [profile] = await tx
        .select({ balance: memberProfiles.balance })
        .from(memberProfiles)
        .where(eq(memberProfiles.userId, member.id))
        .for('update')
      const [reward] = await tx
        .select()
        .from(rewards)
        .where(and(eq(rewards.id, rewardId), eq(rewards.active, true)))
        .limit(1)
      if (!profile) throw new UserError('Member not found.')
      if (!reward) throw new UserError('That reward is no longer available.')

      const [{ reserved }] = await tx
        .select({
          reserved: sql<number>`coalesce(sum(${redemptions.cost}), 0)::int`,
        })
        .from(redemptions)
        .where(
          and(
            eq(redemptions.userId, member.id),
            eq(redemptions.status, 'pending'),
          ),
        )

      if (profile.balance - reserved < reward.cost) {
        throw new UserError(
          reserved > 0
            ? 'Not enough coins once your pending requests are counted.'
            : 'You do not have enough coins for this reward yet.',
        )
      }

      await tx.insert(redemptions).values({
        rewardId,
        userId: member.id,
        rewardName: reward.name,
        cost: reward.cost,
        memberNote,
      })
    })

    revalidatePath('/rewards')
    revalidatePath('/dashboard')
    revalidatePath('/admin')
    return {
      ok: true,
      message:
        'Request sent. Coins are deducted once an admin or moderator approves it.',
    }
  } catch (error) {
    return fail(error)
  }
}

export async function updateProfile(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    const member = await requireActor('member')
    const bio = field(formData, 'bio', 500) || null
    const discordUsername = field(formData, 'discordUsername', 64) || null
    if (discordUsername && !/^[a-z0-9_.]{2,32}$/i.test(discordUsername)) {
      throw new UserError(
        'Discord usernames are 2-32 letters, numbers, periods, or underscores.',
      )
    }

    const changedDiscord =
      discordUsername !== member.profile.discordUsername

    await db
      .update(memberProfiles)
      .set({
        bio,
        discordUsername,
        // A new Discord username must be verified again.
        ...(changedDiscord ? { discordVerifiedAt: null, discordId: null } : {}),
        updatedAt: new Date(),
      })
      .where(eq(memberProfiles.userId, member.id))

    revalidatePath('/dashboard')
    return { ok: true, message: 'Profile saved.' }
  } catch (error) {
    return fail(error)
  }
}
