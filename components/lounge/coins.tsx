import { cn } from '@/lib/utils'

const formatter = new Intl.NumberFormat('en-US')

export function formatCoins(value: number) {
  return formatter.format(value)
}

export function Coins({
  value,
  signed = false,
  className,
}: {
  value: number
  signed?: boolean
  className?: string
}) {
  const sign = signed && value > 0 ? '+' : ''
  return (
    <span className={cn('inline-flex items-baseline gap-1 tabular-nums', className)}>
      <span>
        {sign}
        {formatCoins(value)}
      </span>
      <span className="text-[0.7em] uppercase tracking-[0.2em] text-gold">
        coins
      </span>
    </span>
  )
}

export function formatDate(date: Date) {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date)
}
