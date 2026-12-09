import 'server-only'

import { and, asc, desc, eq, sql } from 'drizzle-orm'
import { alias } from 'drizzle-orm/pg-core'
import { db } from '@/lib/db'
import {
  coinTransactions,
  memberProfiles,
  questSubmissions,
  quests,
  redemptions,
  rewards,
  user,
} from '@/lib/db/schema'

// --- Member-scoped reads (always filtered by the verified user id) --------

export async function getMemberStats(userId: string) {
  const [row] = await db
    .select({
      pendingQuests: sql<number>`(select count(*)::int from ${questSubmissions} where ${questSubmissions.userId} = ${userId} and ${questSubmissions.status} = 'pending')`,
      reservedCoins: sql<number>`(select coalesce(sum(${redemptions.cost}), 0)::int from ${redemptions} where ${redemptions.userId} = ${userId} and ${redemptions.status} = 'pending')`,
      rank: sql<number | null>`(select r from (select ${memberProfiles.userId} as uid, rank() over (order by ${memberProfiles.lifetimeEarned} desc) as r from ${memberProfiles} where ${memberProfiles.status} = 'active') ranked where uid = ${userId})::int`,
    })
    .from(sql`(select 1) as one`)
  return row
}

export function getMemberTransactions(userId: string, limit = 100) {
  return db
    .select()
    .from(coinTransactions)
    .where(eq(coinTransactions.userId, userId))
    .orderBy(desc(coinTransactions.createdAt), desc(coinTransactions.id))
    .limit(limit)
}

export function getMemberSubmissions(userId: string) {
  return db
    .select({
      id: questSubmissions.id,
      questTitle: quests.title,
      status: questSubmissions.status,
      coinReward: questSubmissions.coinReward,
      reviewNote: questSubmissions.reviewNote,
      createdAt: questSubmissions.createdAt,
    })
    .from(questSubmissions)
    .innerJoin(quests, eq(quests.id, questSubmissions.questId))
    .where(eq(questSubmissions.userId, userId))
    .orderBy(desc(questSubmissions.createdAt))
    .limit(30)
}

export function getMemberRedemptions(userId: string) {
  return db
    .select()
    .from(redemptions)
    .where(eq(redemptions.userId, userId))
    .orderBy(desc(redemptions.createdAt))
    .limit(30)
}

// --- Public-to-members catalog -------------------------------------------

export function getActiveQuests() {
  return db
    .select()
    .from(quests)
    .where(eq(quests.active, true))
    .orderBy(asc(quests.coinReward))
}

export function getActiveRewards() {
  return db
    .select()
    .from(rewards)
    .where(eq(rewards.active, true))
    .orderBy(asc(rewards.cost))
}

export function getLeaderboard(limit = 50) {
  return db
    .select({
      userId: memberProfiles.userId,
      name: user.name,
      lifetimeEarned: memberProfiles.lifetimeEarned,
      balance: memberProfiles.balance,
      role: memberProfiles.role,
    })
    .from(memberProfiles)
    .innerJoin(user, eq(user.id, memberProfiles.userId))
    .where(eq(memberProfiles.status, 'active'))
    .orderBy(desc(memberProfiles.lifetimeEarned), asc(memberProfiles.createdAt))
    .limit(limit)
}

// --- Staff reads (callers must verify staff access first) ----------------

export function getPendingSubmissions() {
  return db
    .select({
      id: questSubmissions.id,
      userId: questSubmissions.userId,
      memberName: user.name,
      questTitle: quests.title,
      proof: questSubmissions.proof,
      proofUrl: questSubmissions.proofUrl,
      coinReward: questSubmissions.coinReward,
      createdAt: questSubmissions.createdAt,
    })
    .from(questSubmissions)
    .innerJoin(quests, eq(quests.id, questSubmissions.questId))
    .innerJoin(user, eq(user.id, questSubmissions.userId))
    .where(eq(questSubmissions.status, 'pending'))
    .orderBy(asc(questSubmissions.createdAt))
}

export function getPendingRedemptions() {
  return db
    .select({
      id: redemptions.id,
      userId: redemptions.userId,
      memberName: user.name,
      rewardName: redemptions.rewardName,
      cost: redemptions.cost,
      memberNote: redemptions.memberNote,
      balance: memberProfiles.balance,
      createdAt: redemptions.createdAt,
    })
    .from(redemptions)
    .innerJoin(user, eq(user.id, redemptions.userId))
    .innerJoin(memberProfiles, eq(memberProfiles.userId, redemptions.userId))
    .where(eq(redemptions.status, 'pending'))
    .orderBy(asc(redemptions.createdAt))
}

export function getAllMembers() {
  return db
    .select({
      userId: memberProfiles.userId,
      name: user.name,
      email: user.email,
      role: memberProfiles.role,
      status: memberProfiles.status,
      discordUsername: memberProfiles.discordUsername,
      discordVerifiedAt: memberProfiles.discordVerifiedAt,
      balance: memberProfiles.balance,
      lifetimeEarned: memberProfiles.lifetimeEarned,
      createdAt: memberProfiles.createdAt,
    })
    .from(memberProfiles)
    .innerJoin(user, eq(user.id, memberProfiles.userId))
    .orderBy(
      sql`case ${memberProfiles.status} when 'pending' then 0 when 'active' then 1 else 2 end`,
      desc(memberProfiles.createdAt),
    )
}

export function getAllQuests() {
  return db.select().from(quests).orderBy(desc(quests.active), asc(quests.id))
}

export function getAllRewards() {
  return db
    .select()
    .from(rewards)
    .orderBy(desc(rewards.active), asc(rewards.cost))
}

const actor = alias(user, 'actor')

export function getAllTransactions(limit = 200) {
  return db
    .select({
      id: coinTransactions.id,
      memberName: user.name,
      actorName: actor.name,
      amount: coinTransactions.amount,
      balanceAfter: coinTransactions.balanceAfter,
      type: coinTransactions.type,
      description: coinTransactions.description,
      createdAt: coinTransactions.createdAt,
    })
    .from(coinTransactions)
    .innerJoin(user, eq(user.id, coinTransactions.userId))
    .leftJoin(actor, eq(actor.id, coinTransactions.actorId))
    .orderBy(desc(coinTransactions.createdAt), desc(coinTransactions.id))
    .limit(limit)
}

export async function getPendingCounts() {
  const [row] = await db
    .select({
      submissions: sql<number>`(select count(*)::int from ${questSubmissions} where ${questSubmissions.status} = 'pending')`,
      redemptions: sql<number>`(select count(*)::int from ${redemptions} where ${redemptions.status} = 'pending')`,
      members: sql<number>`(select count(*)::int from ${memberProfiles} where ${memberProfiles.status} = 'pending')`,
    })
    .from(sql`(select 1) as one`)
  return row
}
