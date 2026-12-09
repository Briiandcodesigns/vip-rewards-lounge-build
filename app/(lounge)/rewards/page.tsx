import type { Metadata } from 'next'
import { requestRedemption } from '@/app/actions/member'
import { ActionForm, SubmitButton } from '@/components/action-form'
import { Coins } from '@/components/lounge/coins'
import { EmptyState, PageHeading } from '@/components/lounge/page-heading'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { requireMemberPage } from '@/lib/member'
import { getActiveRewards, getMemberStats } from '@/lib/queries'

export const metadata: Metadata = { title: 'Rewards' }

const CATEGORY_LABELS: Record<string, string> = {
  invitation: 'Free invitations',
  discount: 'Package discounts',
  upgrade: 'Upgrades',
  add_on: 'Add-ons',
  extra_pages: 'Extra pages',
}

export default async function RewardsPage() {
  const member = await requireMemberPage()
  const [rewards, stats] = await Promise.all([
    getActiveRewards(),
    getMemberStats(member.id),
  ])
  const available = Math.max(0, member.profile.balance - stats.reservedCoins)
  const canRedeem = member.profile.status === 'active'
  const categories = Object.keys(CATEGORY_LABELS).filter((c) =>
    rewards.some((r) => r.category === c),
  )

  return (
    <>
      <PageHeading eyebrow="Spend coins" title="The rewards boutique">
        <p>
          You have <Coins value={available} className="text-foreground" /> available.
          Coins are reserved when you request a reward and only spent once a
          moderator approves it.
        </p>
      </PageHeading>

      {rewards.length === 0 ? (
        <EmptyState>The boutique is being restocked.</EmptyState>
      ) : (
        categories.map((category) => (
          <section key={category} aria-labelledby={`cat-${category}`} className="flex flex-col gap-4">
            <h2 id={`cat-${category}`} className="font-serif text-2xl italic text-primary">
              {CATEGORY_LABELS[category]}
            </h2>
            <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {rewards
                .filter((r) => r.category === category)
                .map((reward) => {
                  const affordable = available >= reward.cost
                  return (
                    <li key={reward.id} className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-6">
                      <div className="flex flex-col gap-2">
                        <h3 className="font-serif text-xl text-balance">{reward.name}</h3>
                        <Coins value={reward.cost} className="text-lg text-gold" />
                      </div>
                      <p className="flex-1 leading-relaxed text-muted-foreground">{reward.description}</p>
                      {canRedeem ? (
                        <ActionForm action={requestRedemption} resetOnSuccess>
                          <input type="hidden" name="rewardId" value={reward.id} />
                          <Label htmlFor={`note-${reward.id}`} className="sr-only">
                            Note for {reward.name}
                          </Label>
                          <Input
                            id={`note-${reward.id}`}
                            name="memberNote"
                            maxLength={500}
                            placeholder="Order number or note (optional)"
                            disabled={!affordable}
                          />
                          <SubmitButton variant={affordable ? 'default' : 'outline'}>
                            {affordable
                              ? 'Request reward'
                              : `${reward.cost - available} more coins needed`}
                          </SubmitButton>
                        </ActionForm>
                      ) : (
                        <p className="text-sm text-muted-foreground">Unlocks after verification.</p>
                      )}
                    </li>
                  )
                })}
            </ul>
          </section>
        ))
      )}
    </>
  )
}
