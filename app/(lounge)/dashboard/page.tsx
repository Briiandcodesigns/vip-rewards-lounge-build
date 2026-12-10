import type { Metadata } from 'next'
import Link from 'next/link'
import { updateProfile } from '@/app/actions/member'
import { ActionForm, SubmitButton } from '@/components/action-form'
import { Coins, formatDate } from '@/components/lounge/coins'
import { EmptyState } from '@/components/lounge/page-heading'
import { StatusPill } from '@/components/lounge/status-pill'
import { VipCard } from '@/components/lounge/vip-card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { requireMemberPage } from '@/lib/member'
import {
  getMemberRedemptions,
  getMemberStats,
  getMemberSubmissions,
} from '@/lib/queries'
import { DiscordConnectButton } from './components/discord-connect-button'
export const metadata: Metadata = { title: 'Lounge' }

export default async function DashboardPage() {
  const member = await requireMemberPage()
  const [stats, submissions, redemptions] = await Promise.all([
    getMemberStats(member.id),
    getMemberSubmissions(member.id),
    getMemberRedemptions(member.id),
  ])
  const { profile } = member
  const pending = profile.status === 'pending'

  return (
    <>
      {pending ? (
        <section
          aria-labelledby="verify"
          className="flex flex-col gap-2 rounded-2xl border border-gold/40 bg-secondary p-5"
        >
          <h2 id="verify" className="font-serif text-xl">
            Almost in, {member.name.split(' ')[0]}
          </h2>
          <p className="leading-relaxed text-muted-foreground">
            {profile.discordUsername
              ? 'Your Discord username is on file. A moderator will confirm your VIP role shortly, then quests and rewards unlock.'
              : 'Add your Discord username below so a moderator can confirm your VIP role. Quests and rewards unlock once you are verified.'}
          </p>
        </section>
      ) : null}

      <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
        <VipCard
          name={member.name}
          role={profile.role}
          status={profile.status}
          balance={profile.balance}
          reserved={stats.reservedCoins}
          lifetime={profile.lifetimeEarned}
          rank={stats.rank}
          discordUsername={profile.discordUsername}
        />

        <section aria-labelledby="profile" className="flex flex-col gap-4 rounded-3xl border border-border p-6">
          <h2 id="profile" className="font-serif text-2xl">Your profile</h2>
          <ActionForm action={updateProfile}>
            <div className="flex flex-col gap-2">
              <Label htmlFor="discordUsername">Discord username</Label>
              <Input
                id="discordUsername"
                name="discordUsername"
                defaultValue={profile.discordUsername ?? ''}
                maxLength={64}
                placeholder="briilover"
                disabled={Boolean(profile.discordVerifiedAt)}
                aria-describedby="discord-help"
              />
              <p id="discord-help" className="text-xs text-muted-foreground">
                {profile.discordVerifiedAt
                  ? `Verified ${formatDate(profile.discordVerifiedAt)}. Ask a moderator to change it.`
                  : 'Used to confirm your VIP role on the Brii & Co. Discord.'}
              </p>
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="bio">About you</Label>
              <Textarea
                id="bio"
                name="bio"
                defaultValue={profile.bio ?? ''}
                maxLength={500}
                rows={3}
                placeholder="Planning a spring wedding, obsessed with blush and gold…"
              />
            </div>
            <SubmitButton variant="outline">Save profile</SubmitButton>
          </ActionForm>
          <DiscordConnectButton  />
        </section>
      </div>

      <div className="grid gap-8 md:grid-cols-2">
        <section aria-labelledby="recent-quests" className="flex flex-col gap-4">
          <div className="flex items-baseline justify-between">
            <h2 id="recent-quests" className="font-serif text-2xl">Quest submissions</h2>
            <Link href="/quests" className="text-sm text-primary hover:underline">
              Browse quests
            </Link>
          </div>
          {submissions.length === 0 ? (
            <EmptyState>No quests submitted yet.</EmptyState>
          ) : (
            <ul className="flex flex-col divide-y divide-border rounded-2xl border border-border">
              {submissions.slice(0, 6).map((s) => (
                <li key={s.id} className="flex flex-col gap-1 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-medium">{s.questTitle}</span>
                    <StatusPill value={s.status} />
                  </div>
                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <span>{formatDate(s.createdAt)}</span>
                    <Coins value={s.coinReward} signed />
                  </div>
                  {s.reviewNote ? (
                    <p className="text-sm italic text-muted-foreground">{`"${s.reviewNote}"`}</p>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="recent-rewards" className="flex flex-col gap-4">
          <div className="flex items-baseline justify-between">
            <h2 id="recent-rewards" className="font-serif text-2xl">Reward requests</h2>
            <Link href="/rewards" className="text-sm text-primary hover:underline">
              Visit the boutique
            </Link>
          </div>
          {redemptions.length === 0 ? (
            <EmptyState>No rewards redeemed yet.</EmptyState>
          ) : (
            <ul className="flex flex-col divide-y divide-border rounded-2xl border border-border">
              {redemptions.slice(0, 6).map((r) => (
                <li key={r.id} className="flex flex-col gap-1 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-medium">{r.rewardName}</span>
                    <StatusPill value={r.status} />
                  </div>
                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <span>{formatDate(r.createdAt)}</span>
                    <Coins value={-r.cost} />
                  </div>
                  {r.reviewNote ? (
                    <p className="text-sm italic text-muted-foreground">{`"${r.reviewNote}"`}</p>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  )
}
