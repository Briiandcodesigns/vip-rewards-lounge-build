'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useState } from 'react'
import { LogOut } from 'lucide-react'
import { signOut } from '@/lib/auth-client'
import { cn } from '@/lib/utils'

const LINKS = [
  { href: '/dashboard', label: 'Lounge' },
  { href: '/quests', label: 'Quests' },
  { href: '/rewards', label: 'Rewards' },
  { href: '/leaderboard', label: 'Leaderboard' },
  { href: '/history', label: 'History' },
]

export function LoungeNav({
  isStaff,
  pendingReviews,
}: {
  isStaff: boolean
  pendingReviews: number
}) {
  const pathname = usePathname()
  const router = useRouter()
  const [signingOut, setSigningOut] = useState(false)
  const links = isStaff ? [...LINKS, { href: '/admin', label: 'Admin' }] : LINKS

  async function handleSignOut() {
    setSigningOut(true)
    await signOut()
    router.push('/sign-in')
    router.refresh()
  }

  return (
    <header className="sticky top-0 z-20 border-b border-border bg-background/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3 md:flex-row md:items-center md:justify-between md:px-6">
        <div className="flex items-center justify-between gap-4">
          <Link href="/dashboard" className="flex flex-col leading-none">
            <span className="font-serif text-xl italic">Brii &amp; Co.</span>
            <span className="text-[0.65rem] uppercase tracking-[0.35em] text-gold">
              VIP Lounge
            </span>
          </Link>
          <button
            type="button"
            onClick={handleSignOut}
            disabled={signingOut}
            className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground disabled:opacity-50 md:hidden"
          >
            <LogOut className="size-4" aria-hidden="true" />
            Sign out
          </button>
        </div>
        <nav aria-label="Lounge" className="-mx-1 flex items-center gap-1 overflow-x-auto">
          {links.map((link) => {
            const active = pathname === link.href
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-sm transition-colors',
                  active
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {link.label}
                {link.href === '/admin' && pendingReviews > 0 ? (
                  <span className="rounded-full bg-gold px-1.5 text-xs text-gold-foreground tabular-nums">
                    <span className="sr-only">, </span>
                    {pendingReviews}
                    <span className="sr-only"> pending</span>
                  </span>
                ) : null}
              </Link>
            )
          })}
          <button
            type="button"
            onClick={handleSignOut}
            disabled={signingOut}
            className="ml-2 hidden items-center gap-2 rounded-full px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground disabled:opacity-50 md:inline-flex"
          >
            <LogOut className="size-4" aria-hidden="true" />
            Sign out
          </button>
        </nav>
      </div>
    </header>
  )
}
