import type { Metadata } from 'next'
import { Coins, formatDate } from '@/components/lounge/coins'
import { EmptyState, PageHeading } from '@/components/lounge/page-heading'
import { requireMemberPage } from '@/lib/member'
import { getMemberTransactions } from '@/lib/queries'
import { cn } from '@/lib/utils'

export const metadata: Metadata = { title: 'History' }

const TYPE_LABELS: Record<string, string> = {
  quest_award: 'Quest',
  redemption: 'Reward',
  admin_adjustment: 'Adjustment',
}

export default async function HistoryPage() {
  const member = await requireMemberPage()
  const transactions = await getMemberTransactions(member.id)

  return (
    <>
      <PageHeading eyebrow="Your ledger" title="Coin history">
        Every coin earned and spent, with your running balance.
      </PageHeading>
      {transactions.length === 0 ? (
        <EmptyState>Your coin history starts with your first approved quest.</EmptyState>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-border">
          <table className="w-full min-w-[560px] text-sm">
            <caption className="sr-only">Coin transactions</caption>
            <thead className="text-left text-xs uppercase tracking-[0.15em] text-muted-foreground">
              <tr className="border-b border-border">
                <th scope="col" className="px-5 py-3 font-normal">Date</th>
                <th scope="col" className="px-5 py-3 font-normal">Type</th>
                <th scope="col" className="px-5 py-3 font-normal">Details</th>
                <th scope="col" className="px-5 py-3 text-right font-normal">Amount</th>
                <th scope="col" className="px-5 py-3 text-right font-normal">Balance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {transactions.map((t) => (
                <tr key={t.id}>
                  <td className="whitespace-nowrap px-5 py-3 text-muted-foreground">{formatDate(t.createdAt)}</td>
                  <td className="px-5 py-3">{TYPE_LABELS[t.type] ?? t.type}</td>
                  <td className="px-5 py-3 text-muted-foreground">{t.description}</td>
                  <td className={cn('px-5 py-3 text-right', t.amount > 0 ? 'text-primary' : 'text-destructive')}>
                    <Coins value={t.amount} signed />
                  </td>
                  <td className="px-5 py-3 text-right tabular-nums">{t.balanceAfter}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}
