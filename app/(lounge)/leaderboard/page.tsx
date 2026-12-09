import type { Metadata } from 'next'
import { Coins } from '@/components/lounge/coins'
import { EmptyState, PageHeading } from '@/components/lounge/page-heading'
import { requireMemberPage } from '@/lib/member'
import { getLeaderboard } from '@/lib/queries'
import { cn } from '@/lib/utils'

export const metadata: Metadata = { title: 'Leaderboard' }

export default async function LeaderboardPage() {
  const member = await requireMemberPage()
  const rows = await getLeaderboard()

  return (
    <>
      <PageHeading eyebrow="Hall of fame" title="Leaderboard">
        Ranked by lifetime coins earned, so spending your coins never costs you
        your place.
      </PageHeading>
      {rows.length === 0 ? (
        <EmptyState>No verified members yet.</EmptyState>
      ) : (
        <ol className="flex flex-col divide-y divide-border rounded-2xl border border-border">
          {rows.map((row, index) => {
            const isMe = row.userId === member.id
            return (
              <li
                key={row.userId}
                className={cn(
                  'flex items-center gap-4 px-5 py-4',
                  isMe && 'bg-secondary',
                )}
              >
                <span
                  className={cn(
                    'w-8 font-serif text-2xl tabular-nums',
                    index < 3 ? 'text-gold' : 'text-muted-foreground',
                  )}
                >
                  {index + 1}
                </span>
                <span className="flex-1 truncate">
                  {row.name}
                  {isMe ? <span className="ml-2 text-sm text-primary">(you)</span> : null}
                </span>
                <Coins value={row.lifetimeEarned} />
              </li>
            )
          })}
        </ol>
      )}
    </>
  )
}
