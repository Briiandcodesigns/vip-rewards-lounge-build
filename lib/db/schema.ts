import {
  pgTable,
  text,
  timestamp,
  boolean,
  integer,
  serial,
} from 'drizzle-orm/pg-core'

// --- Better Auth required tables (camelCase columns match Better Auth) -----

export const user = pgTable('user', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: boolean('emailVerified').notNull().default(false),
  image: text('image'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const session = pgTable('session', {
  id: text('id').primaryKey(),
  expiresAt: timestamp('expiresAt').notNull(),
  token: text('token').notNull().unique(),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
  ipAddress: text('ipAddress'),
  userAgent: text('userAgent'),
  userId: text('userId')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
})

export const account = pgTable('account', {
  id: text('id').primaryKey(),
  accountId: text('accountId').notNull(),
  providerId: text('providerId').notNull(),
  userId: text('userId')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  accessToken: text('accessToken'),
  refreshToken: text('refreshToken'),
  idToken: text('idToken'),
  accessTokenExpiresAt: timestamp('accessTokenExpiresAt'),
  refreshTokenExpiresAt: timestamp('refreshTokenExpiresAt'),
  scope: text('scope'),
  password: text('password'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const verification = pgTable('verification', {
  id: text('id').primaryKey(),
  identifier: text('identifier').notNull(),
  value: text('value').notNull(),
  expiresAt: timestamp('expiresAt').notNull(),
  createdAt: timestamp('createdAt').defaultNow(),
  updatedAt: timestamp('updatedAt').defaultNow(),
})

// --- VIP Rewards Lounge tables ---------------------------------------------

export type MemberRole = 'member' | 'moderator' | 'admin'
export type MemberStatus = 'pending' | 'active' | 'suspended'
export type ReviewStatus = 'pending' | 'approved' | 'rejected'
export type TransactionType = 'quest_award' | 'redemption' | 'admin_adjustment' | 'discord_message'
export type RewardCategory =
  | 'invitation'
  | 'discount'
  | 'upgrade'
  | 'add_on'
  | 'extra_pages'

export const memberProfiles = pgTable('member_profiles', {
  userId: text('userId').primaryKey(),
  role: text('role').$type<MemberRole>().notNull().default('member'),
  status: text('status').$type<MemberStatus>().notNull().default('pending'),
  discordUsername: text('discordUsername'),
  discordId: text('discordId'),
  discordVerifiedAt: timestamp('discordVerifiedAt'),
  bio: text('bio'),
  balance: integer('balance').notNull().default(0),
  lifetimeEarned: integer('lifetimeEarned').notNull().default(0),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const quests = pgTable('quests', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  proofInstructions: text('proofInstructions'),
  coinReward: integer('coinReward').notNull(),
  active: boolean('active').notNull().default(true),
  createdBy: text('createdBy'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const questSubmissions = pgTable('quest_submissions', {
  id: serial('id').primaryKey(),
  questId: integer('questId').notNull(),
  userId: text('userId').notNull(),
  proof: text('proof').notNull(),
  proofUrl: text('proofUrl'),
  status: text('status').$type<ReviewStatus>().notNull().default('pending'),
  coinReward: integer('coinReward').notNull(),
  reviewedBy: text('reviewedBy'),
  reviewedAt: timestamp('reviewedAt'),
  reviewNote: text('reviewNote'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
})

export const rewards = pgTable('rewards', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  description: text('description').notNull(),
  category: text('category').$type<RewardCategory>().notNull(),
  cost: integer('cost').notNull(),
  active: boolean('active').notNull().default(true),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const redemptions = pgTable('redemptions', {
  id: serial('id').primaryKey(),
  rewardId: integer('rewardId').notNull(),
  userId: text('userId').notNull(),
  rewardName: text('rewardName').notNull(),
  cost: integer('cost').notNull(),
  memberNote: text('memberNote'),
  status: text('status').$type<ReviewStatus>().notNull().default('pending'),
  reviewedBy: text('reviewedBy'),
  reviewedAt: timestamp('reviewedAt'),
  reviewNote: text('reviewNote'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
})

export const coinTransactions = pgTable('coin_transactions', {
  id: serial('id').primaryKey(),
  userId: text('userId').notNull(),
  amount: integer('amount').notNull(),
  balanceAfter: integer('balanceAfter').notNull(),
  type: text('type').$type<TransactionType>().notNull(),
  description: text('description').notNull(),
  submissionId: integer('submissionId').unique(),
  discordMessageId: text('discordMessageId').unique(),
  actorId: text('actorId'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
})
