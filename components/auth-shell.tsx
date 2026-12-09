import Image from 'next/image'
import Link from 'next/link'

export function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string
  subtitle: string
  children: React.ReactNode
}) {
  return (
    <main className="grid min-h-dvh lg:grid-cols-2">
      <div className="relative hidden lg:block">
        <Image
          src="/images/lounge-hero.png"
          alt="Blush invitation with gold foil and a wax seal on black velvet"
          fill
          priority
          className="object-cover"
        />
      </div>
      <div className="flex items-center justify-center px-5 py-12">
        <div className="flex w-full max-w-sm flex-col gap-8">
          <Link href="/" className="flex flex-col gap-1">
            <span className="font-serif text-2xl italic">Brii &amp; Co. Designs</span>
            <span className="text-xs uppercase tracking-[0.35em] text-gold">
              VIP Rewards Lounge
            </span>
          </Link>
          <div className="flex flex-col gap-2">
            <h1 className="font-serif text-3xl text-balance">{title}</h1>
            <p className="leading-relaxed text-muted-foreground">{subtitle}</p>
          </div>
          {children}
        </div>
      </div>
    </main>
  )
}
