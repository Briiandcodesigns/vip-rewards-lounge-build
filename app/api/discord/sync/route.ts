import { headers } from 'next/headers'
import { NextResponse } from 'next/server'
import { and, eq } from 'drizzle-orm'
import { auth } from '@/lib/auth'
import {db } from '@/lib/db'

import { account, memberProfiles } from '@/lib/db/schema'

export async function GET(request: Request) {
  const dashboardUrl = new URL('/dashboard?discord=error', request.url)

try {
  const session = await auth.api.getSession({
    headers: await headers(),
  })
  
  if (!session) {
    return NextResponse.redirect(dashboardUrl)
  }
   const [discordAccount] = await db
     .select({ discordId: account.accountId })
     .from(account)
     .where(
       and(
         eq(account.userId, session.user.id),
         eq(account.providerId, 'discord'),
      ),
    )
  .limit(1)
  if (!discordAccount?.discordId) {
    return NextResponse.redirect(dashboardUrl)
  }

  const [profile] = await db
    .update(memberProfiles)
    .set({
      discordId: discordAccount.discordId,
      discordVerifiedAt: new Date(),
      updatedAt: new Date(),
    })
  .where(eq(memberProfiles.userId, session.user.id))
  .returning({ userId: memberProfiles.userId})

  if (!profile) {
    return NextResponse.redirect(dashboardUrl)
  }

  return NextResponse.redirect(
    new URL('/dashboard?discord=connected', request.url),
 )
} catch (error) { 
  console.error('[discord] account sync failed :', error)
  return NextResponse.redirect(dashboardUrl)
}
}
