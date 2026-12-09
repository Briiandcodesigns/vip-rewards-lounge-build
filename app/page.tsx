import Image from 'next/image'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { buttonVariants } from '@/components/ui/button'
import { getCurrentMember } from '@/lib/member'

const STEPS = [
  {
    title: 'Join & verify',
    body: 'Create your lounge account and add your Discord username. A moderator confirms your VIP role.',
  },
  {
    title: 'Complete quests',
    body: 'Leave reviews, share designs, and refer friends. Submit proof and earn Brii Coins once it is approved.',
  },
  {
    title: 'Redeem rewards',
    body: 'Trade coins for free invitations, package discounts, upgrades, add-ons, and extra pages.',
  },
]

export default async function HomePage() {
  const member = await getCurrentMember()
  if (member) redirect('/dashboard')

  return (
    <main className="mx-auto flex min-h-dvh max-w-6xl flex-col px-5 md:px-8">
      <header className="flex items-center justify-between py-6">
        <div className="flex flex-col leading-none">
          <span className="font-serif text-xl italic">Brii &amp; Co.</span>
          <span className="text-[0.65rem] uppercase tracking-[0.35em] text-gold">
            Designs
          </span>
        </div>
        <Link
          href="/sign-in"
          className="text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          Member sign in
        </Link>
      </header>

      <section className="grid flex-1 items-center gap-10 py-8 md:grid-cols-[1.1fr_0.9fr] md:py-16">
        <div className="flex flex-col gap-7">
          <p className="text-xs uppercase tracking-[0.35em] text-gold">
            For Discord VIP members
          </p>
          <h1 className="font-serif text-5xl leading-[1.05] text-balance md:text-7xl">
            The <span className="italic text-primary">VIP</span> Rewards{' '}
            <span className="gold-foil">Lounge</span>
          </h1>
          <p className="max-w-lg text-lg leading-relaxed text-muted-foreground text-pretty">
            A private lounge for the Brii &amp; Co. inner circle. Complete
            quests, collect Brii Coins, and spend them on the designs you love.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/sign-up" className={buttonVariants({ size: 'lg' })}>
              Request VIP access
            </Link>
            <Link href="/sign-in" className={buttonVariants({ size: 'lg', variant: 'outline' })}>
              I&apos;m already a member
            </Link>
          </div>
        </div>
        <div className="relative aspect-[4/5] overflow-hidden rounded-3xl border border-gold/30">
          <Image
            src="/images/lounge-hero.png"
            alt="Blush invitation with gold foil and a wax seal on black velvet"
            fill
            priority
            sizes="(min-width: 768px) 45vw, 100vw"
            className="object-cover"
          />
        </div>
      </section>

      <section aria-labelledby="how" className="flex flex-col gap-8 py-14">
        <div className="gold-rule h-px w-full" />
        <h2 id="how" className="font-serif text-3xl">
          How the lounge works
        </h2>
        <ol className="grid gap-8 md:grid-cols-3">
          {STEPS.map((step) => (
            <li key={step.title} className="flex flex-col gap-2">
              <h3 className="font-serif text-xl italic text-primary">
                {step.title}
              </h3>
              <p className="leading-relaxed text-muted-foreground">{step.body}</p>
            </li>
          ))}
        </ol>
      </section>
    </main>
  )
}
