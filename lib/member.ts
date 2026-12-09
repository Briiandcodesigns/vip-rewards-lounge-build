import 'server-only'

import { cache } from 'react'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { eq, sql } from 'drizzle-orm'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { memberProfiles, type MemberRole } from '@/lib/db/schema'

export type CurrentMember = {
  id: string
  name: string
  email: string
  profile: typeof memberProfiles.$inferSelect
}

async function ensureProfile(userId: string) {
  const [existing] = await db
    .select()
    .from(memberProfiles)
    .where(eq(memberProfiles.userId, userId))
    .limit(1)
  if (existing) return existing

  // The first account in the lounge becomes the owner/admin. The advisory lock
  // serializes concurrent first sign-ups so only one admin can be bootstrapped.
  return db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(7731001)`)
    const [again] = await tx
      .select()
      .from(memberProfiles)
      .where(eq(memberProfiles.userId, userId))
      .limit(1)
    if (again) return again

    const [anyAdmin] = await tx
      .select({ userId: memberProfiles.userId })
      .from(memberProfiles)
      .where(eq(memberProfiles.role, 'admin'))
      .limit(1)

    const [created] = await tx
      .insert(memberProfiles)
      .values({
        userId,
        role: anyAdmin ? 'member' : 'admin',
        status: anyAdmin ? 'pending' : 'active',
      })
      .returning()
    return created
  })
}

export const getCurrentMember = cache(
  async (): Promise<CurrentMember | null> => {
    const session = await auth.api.getSession({ headers: await headers() })
    if (!session?.user) return null
    const profile = await ensureProfile(session.user.id)
    return {
      id: session.user.id,
      name: session.user.name,
      email: session.user.email,
      profile,
    }
  },
)

export async function requireMemberPage() {
  const member = await getCurrentMember()
  if (!member) redirect('/sign-in')
  return member
}

export async function requireStaffPage() {
  const member = await requireMemberPage()
  if (!isStaff(member.profile.role) || member.profile.status !== 'active') {
    redirect('/dashboard')
  }
  return member
}

export function isStaff(role: MemberRole) {
  return role === 'admin' || role === 'moderator'
}

export class AccessError extends Error {}

/** For server actions: throws instead of redirecting. */
export async function requireActor(
  level: 'member' | 'active' | 'staff' | 'admin',
) {
  const member = await getCurrentMember()
  if (!member) throw new AccessError('Please sign in again.')
  const { role, status } = member.profile
  if (status === 'suspended') {
    throw new AccessError('Your membership is suspended.')
  }
  if (level === 'active' && status !== 'active') {
    throw new AccessError(
      'Your VIP membership is awaiting verification. A moderator will verify you soon.',
    )
  }
  if (level === 'staff' && (!isStaff(role) || status !== 'active')) {
    throw new AccessError('Only moderators and admins can do that.')
  }
  if (level === 'admin' && (role !== 'admin' || status !== 'active')) {
    throw new AccessError('Only admins can do that.')
  }
  return member
}
