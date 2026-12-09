import type { Metadata } from 'next'
import Link from 'next/link'
import { Approvals } from '@/components/admin/approvals'
import { Catalog } from '@/components/admin/catalog'
import { Ledger } from '@/components/admin/ledger'
import { Members } from '@/components/admin/members'
import { PageHeading } from '@/components/lounge/page-heading'
import { requireStaffPage } from '@/lib/member'
import { getPendingCounts } from '@/lib/queries'
import { cn } from '@/lib/utils'

export const metadata: Metadata = { title: 'Admin' }

const TABS = [
  { id: 'approvals', label: 'Approvals', adminOnly: false },
  { id: 'members', label: 'Members', adminOnly: false },
  { id: 'catalog', label: 'Quests & rewards', adminOnly: true },
  { id: 'ledger', label: 'Ledger', adminOnly: true },
] as const

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>
}) {
  const member = await requireStaffPage()
  const isAdmin = member.profile.role === 'admin'
  const { tab } = await searchParams
  const tabs = TABS.filter((t) => isAdmin || !t.adminOnly)
  const current = tabs.find((t) => t.id === tab)?.id ?? 'approvals'
  const counts = await getPendingCounts()
  const badge: Record<string, number> = {
    approvals: counts.submissions + counts.redemptions,
    members: counts.members,
  }

  return (
    <>
      <PageHeading eyebrow={isAdmin ? 'Admin' : 'Moderator'} title="Lounge console">
        Verify members, review quest proofs, and approve reward requests. Every
        coin movement is written to the ledger.
      </PageHeading>

      <nav aria-label="Admin sections" className="-mx-1 flex gap-1 overflow-x-auto border-b border-border pb-px">
        {tabs.map((t) => (
          <Link
            key={t.id}
            href={`/admin?tab=${t.id}`}
            aria-current={current === t.id ? 'page' : undefined}
            className={cn(
              'inline-flex shrink-0 items-center gap-2 border-b-2 px-3 py-2 text-sm transition-colors',
              current === t.id
                ? 'border-gold text-foreground'
                : 'border-transparent text-muted-foreground hover:text-foreground',
            )}
          >
            {t.label}
            {badge[t.id] ? (
              <span className="rounded-full bg-gold px-1.5 text-xs text-gold-foreground tabular-nums">
                {badge[t.id]}
              </span>
            ) : null}
          </Link>
        ))}
      </nav>

      {current === 'approvals' ? <Approvals /> : null}
      {current === 'members' ? <Members viewerId={member.id} isAdmin={isAdmin} /> : null}
      {current === 'catalog' ? <Catalog /> : null}
      {current === 'ledger' ? <Ledger /> : null}
    </>
  )
}
