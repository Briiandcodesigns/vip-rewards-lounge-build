import { Coins, formatCoins } from '@/components/lounge/coins'
import { StatusPill } from '@/components/lounge/status-pill'

export function VipCard({
  name,
  role,
  status,
  balance,
  reserved,
  lifetime,
  rank,
  discordUsername,
}: {
  name: string
  role: string
  status: string
  balance: number
  reserved: number
  lifetime: number
  rank: number | null
  discordUsername: string | null
}) {
  const available = Math.max(0, balance - reserved)
  return (
    <section
      aria-label="Your VIP card"
      className="relative flex flex-col gap-8 overflow-hidden rounded-3xl border border-gold/40 bg-card p-6 md:p-8"
    >
      <div className="glitter pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
      <div className="relative flex items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <p className="text-xs uppercase tracking-[0.3em] text-gold">
            Brii &amp; Co. VIP
          </p>
          <p className="font-serif text-2xl italic">{name}</p>
          {discordUsername ? (
            <p className="text-sm text-muted-foreground">@{discordUsername}</p>
          ) : null}
        </div>
        <div className="flex flex-wrap justify-end gap-2">
          {role !== 'member' ? <StatusPill value={role} /> : null}
          <StatusPill value={status} />
        </div>
      </div>

      <div className="relative flex flex-col gap-1">
        <p className="text-sm text-muted-foreground">Available to spend</p>
        <p className="font-serif text-6xl leading-none md:text-7xl">
          <span className="gold-foil">{formatCoins(available)}</span>
        </p>
        <p className="text-xs uppercase tracking-[0.3em] text-gold">Brii coins</p>
      </div>

      <dl className="relative grid grid-cols-3 gap-4 border-t border-gold/20 pt-5 text-sm">
        <div className="flex flex-col gap-1">
          <dt className="text-muted-foreground">Balance</dt>
          <dd><Coins value={balance} /></dd>
        </div>
        <div className="flex flex-col gap-1">
          <dt className="text-muted-foreground">Reserved</dt>
          <dd><Coins value={reserved} /></dd>
        </div>
        <div className="flex flex-col gap-1">
          <dt className="text-muted-foreground">Lifetime</dt>
          <dd>
            <Coins value={lifetime} />
            {rank ? (
              <span className="block text-xs text-muted-foreground">Rank #{rank}</span>
            ) : null}
          </dd>
        </div>
      </dl>
    </section>
  )
}
