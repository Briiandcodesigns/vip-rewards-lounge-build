import type { Metadata } from 'next'
import { submitQuest } from '@/app/actions/member'
import { ActionForm, SubmitButton } from '@/components/action-form'
import { Coins } from '@/components/lounge/coins'
import { EmptyState, PageHeading } from '@/components/lounge/page-heading'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { requireMemberPage } from '@/lib/member'
import { getActiveQuests } from '@/lib/queries'

export const metadata: Metadata = { title: 'Quests' }

export default async function QuestsPage() {
  const member = await requireMemberPage()
  const quests = await getActiveQuests()
  const canSubmit = member.profile.status === 'active'

  return (
    <>
      <PageHeading eyebrow="Earn coins" title="Quests">
        Complete a quest, share your proof, and a moderator will award your
        coins once it is approved.
      </PageHeading>

      {!canSubmit ? (
        <p className="rounded-2xl border border-gold/40 bg-secondary p-4 text-sm leading-relaxed">
          Quests unlock once a moderator verifies your VIP membership.
        </p>
      ) : null}

      {quests.length === 0 ? (
        <EmptyState>New quests are on their way. Check back soon.</EmptyState>
      ) : (
        <ul className="grid gap-5 md:grid-cols-2">
          {quests.map((quest) => (
            <li key={quest.id} className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-6">
              <div className="flex items-start justify-between gap-4">
                <h2 className="font-serif text-xl text-balance">{quest.title}</h2>
                <Coins value={quest.coinReward} signed className="shrink-0 text-lg text-gold" />
              </div>
              <p className="leading-relaxed text-muted-foreground">{quest.description}</p>
              {quest.proofInstructions ? (
                <p className="text-sm leading-relaxed">
                  <span className="text-gold">Proof: </span>
                  {quest.proofInstructions}
                </p>
              ) : null}
              {canSubmit ? (
                <details className="group rounded-xl border border-border p-4">
                  <summary className="cursor-pointer text-sm text-primary">
                    Submit this quest
                  </summary>
                  <ActionForm action={submitQuest} resetOnSuccess className="pt-4">
                    <input type="hidden" name="questId" value={quest.id} />
                    <div className="flex flex-col gap-2">
                      <Label htmlFor={`proof-${quest.id}`}>What did you do?</Label>
                      <Textarea id={`proof-${quest.id}`} name="proof" required maxLength={2000} rows={3} />
                    </div>
                    <div className="flex flex-col gap-2">
                      <Label htmlFor={`url-${quest.id}`}>Link (optional)</Label>
                      <Input id={`url-${quest.id}`} name="proofUrl" type="url" maxLength={500} placeholder="https://" />
                    </div>
                    <SubmitButton>Send for review</SubmitButton>
                  </ActionForm>
                </details>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
