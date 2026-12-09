import { Coins, formatDate } from '@/components/lounge/coins'
import { EmptyState } from '@/components/lounge/page-heading'
import { getAllTransactions } from '@/lib/queries'
import { cn } from '@/lib/utils'

export async function Ledger() {
  const rows = await getAllTransactions()
  if (rows.length === 0) return <EmptyState>No coin activity yet.</EmptyState>

  return (
    <div className="overflow-x-auto rounded-2xl border border-border">
      <table className="w-full min-w-[720px] text-sm">
        <caption className="sr-only">All coin transactions</caption>
        <thead className="text-left text-xs uppercase tracking-[0.15em] text-muted-foreground">
          <tr className="border-b border-border">
            <th scope="col" className="px-4 py-3 font-normal">Date</th>
            <th scope="col" className="px-4 py-3 font-normal">Member</th>
            <th scope="col" className="px-4 py-3 font-normal">Details</th>
            <th scope="col" className="px-4 py-3 font-normal">By</th>
            <th scope="col" className="px-4 py-3 text-right font-normal">Amount</th>
            <th scope="col" className="px-4 py-3 text-right font-normal">Balance</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows.map((t) => (
            <tr key={t.id}>
              <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">{formatDate(t.createdAt)}</td>
              <td className="px-4 py-3">{t.memberName}</td>
              <td className="px-4 py-3 text-muted-foreground">{t.description}</td>
              <td className="px-4 py-3 text-muted-foreground">{t.actorName ?? 'System'}</td>
              <td className={cn('px-4 py-3 text-right', t.amount > 0 ? 'text-primary' : 'text-destructive')}>
                <Coins value={t.amount} signed />
              </td>
              <td className="px-4 py-3 text-right tabular-nums">{t.balanceAfter}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
