import { cn } from '@/lib/utils'

const STYLES: Record<string, string> = {
  pending: 'border-gold/40 text-gold',
  active: 'border-primary/40 text-primary',
  approved: 'border-primary/40 text-primary',
  rejected: 'border-destructive/40 text-destructive',
  suspended: 'border-destructive/40 text-destructive',
  admin: 'border-gold bg-gold text-gold-foreground',
  moderator: 'border-gold/60 text-gold',
  member: 'border-border text-muted-foreground',
}

export function StatusPill({ value }: { value: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs uppercase tracking-[0.15em]',
        STYLES[value] ?? 'border-border text-muted-foreground',
      )}
    >
      {value.replace('_', ' ')}
    </span>
  )
}
