import { reviewRedemption, reviewSubmission } from '@/app/actions/staff'
import { ActionForm, SubmitButton } from '@/components/action-form'
import { Coins, formatDate } from '@/components/lounge/coins'
import { EmptyState } from '@/components/lounge/page-heading'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { getPendingRedemptions, getPendingSubmissions } from '@/lib/queries'

function ReviewControls({ idName, id }: { idName: string; id: number }) {
  return (
    <>
      <input type="hidden" name={idName} value={id} />
      <Label htmlFor={`${idName}-${id}-note`} className="sr-only">
        Note to member
      </Label>
      <Input id={`${idName}-${id}-note`} name="reviewNote" maxLength={500} placeholder="Note to member (optional)" />
      <div className="flex gap-2">
        <SubmitButton name="decision" value="approve" className="flex-1">Approve</SubmitButton>
        <SubmitButton name="decision" value="reject" variant="outline" className="flex-1">Reject</SubmitButton>
      </div>
    </>
  )
}

export async function Approvals() {
  const [submissions, redemptions] = await Promise.all([
    getPendingSubmissions(),
    getPendingRedemptions(),
  ])

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <section aria-labelledby="q-review" className="flex flex-col gap-4">
        <h2 id="q-review" className="font-serif text-2xl">
          Quest proofs <span className="text-gold">({submissions.length})</span>
        </h2>
        {submissions.length === 0 ? (
          <EmptyState>No quest proofs waiting.</EmptyState>
        ) : (
          <ul className="flex flex-col gap-4">
            {submissions.map((s) => (
              <li key={s.id} className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-col">
                    <span className="font-medium">{s.questTitle}</span>
                    <span className="text-sm text-muted-foreground">
                      {s.memberName} · {formatDate(s.createdAt)}
                    </span>
                  </div>
                  <Coins value={s.coinReward} signed className="text-gold" />
                </div>
                <p className="whitespace-pre-wrap rounded-lg bg-secondary p-3 text-sm leading-relaxed">{s.proof}</p>
                {s.proofUrl ? (
                  <a href={s.proofUrl} target="_blank" rel="noopener noreferrer nofollow" className="break-all text-sm text-primary underline-offset-4 hover:underline">
                    {s.proofUrl}
                  </a>
                ) : null}
                <ActionForm action={reviewSubmission}>
                  <ReviewControls idName="submissionId" id={s.id} />
                </ActionForm>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="r-review" className="flex flex-col gap-4">
        <h2 id="r-review" className="font-serif text-2xl">
          Reward requests <span className="text-gold">({redemptions.length})</span>
        </h2>
        {redemptions.length === 0 ? (
          <EmptyState>No reward requests waiting.</EmptyState>
        ) : (
          <ul className="flex flex-col gap-4">
            {redemptions.map((r) => (
              <li key={r.id} className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-col">
                    <span className="font-medium">{r.rewardName}</span>
                    <span className="text-sm text-muted-foreground">
                      {r.memberName} · {formatDate(r.createdAt)}
                    </span>
                  </div>
                  <Coins value={-r.cost} className="text-gold" />
                </div>
                <p className="text-sm text-muted-foreground">
                  Member balance: <Coins value={r.balance} className="text-foreground" />
                </p>
                {r.memberNote ? (
                  <p className="whitespace-pre-wrap rounded-lg bg-secondary p-3 text-sm leading-relaxed">{r.memberNote}</p>
                ) : null}
                <ActionForm action={reviewRedemption}>
                  <ReviewControls idName="redemptionId" id={r.id} />
                </ActionForm>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
