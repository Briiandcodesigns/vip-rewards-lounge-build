import { LoungeNav } from '@/components/lounge/lounge-nav'
import { isStaff, requireMemberPage } from '@/lib/member'
import { getPendingCounts } from '@/lib/queries'

export default async function LoungeLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const member = await requireMemberPage()
  const staff =
    isStaff(member.profile.role) && member.profile.status === 'active'
  const counts = staff ? await getPendingCounts() : null
  const pendingReviews = counts
    ? counts.submissions + counts.redemptions + counts.members
    : 0

  if (member.profile.status === 'suspended') {
    return (
      <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-4 px-5 text-center">
        <h1 className="font-serif text-3xl">Membership paused</h1>
        <p className="leading-relaxed text-muted-foreground">
          Your lounge access is currently suspended. Please reach out to the
          Brii &amp; Co. team on Discord if you think this is a mistake.
        </p>
      </main>
    )
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <LoungeNav isStaff={staff} pendingReviews={pendingReviews} />
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-10 px-4 py-8 md:px-6 md:py-12">
        {children}
      </main>
    </div>
  )
}
