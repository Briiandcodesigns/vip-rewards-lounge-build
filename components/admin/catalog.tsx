import { createQuest, createReward, toggleQuest, toggleReward } from '@/app/actions/staff'
import { ActionForm, SubmitButton } from '@/components/action-form'
import { Coins } from '@/components/lounge/coins'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { getAllQuests, getAllRewards } from '@/lib/queries'
import { cn } from '@/lib/utils'

const selectClass =
  'h-9 rounded-md border border-input bg-transparent px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'

export async function Catalog() {
  const [quests, rewards] = await Promise.all([getAllQuests(), getAllRewards()])

  return (
    <div className="grid gap-10 lg:grid-cols-2">
      <section aria-labelledby="quests-admin" className="flex flex-col gap-4">
        <h2 id="quests-admin" className="font-serif text-2xl">Quests</h2>
        <details className="rounded-2xl border border-gold/40 p-5">
          <summary className="cursor-pointer text-sm text-primary">Add a quest</summary>
          <ActionForm action={createQuest} resetOnSuccess className="pt-4">
            <Label htmlFor="q-title">Title</Label>
            <Input id="q-title" name="title" required maxLength={120} />
            <Label htmlFor="q-desc">Description</Label>
            <Textarea id="q-desc" name="description" required maxLength={1000} rows={3} />
            <Label htmlFor="q-proof">Proof instructions</Label>
            <Input id="q-proof" name="proofInstructions" maxLength={500} />
            <Label htmlFor="q-coins">Coin reward</Label>
            <Input id="q-coins" name="coinReward" type="number" min={1} max={10000} required />
            <SubmitButton>Create quest</SubmitButton>
          </ActionForm>
        </details>
        <ul className="flex flex-col divide-y divide-border rounded-2xl border border-border">
          {quests.map((q) => (
            <li key={q.id} className={cn('flex items-center gap-3 p-4', !q.active && 'opacity-60')}>
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="truncate font-medium">{q.title}</span>
                <Coins value={q.coinReward} className="text-sm text-muted-foreground" />
              </div>
              <ActionForm action={toggleQuest}>
                <input type="hidden" name="questId" value={q.id} />
                <input type="hidden" name="active" value={String(!q.active)} />
                <SubmitButton variant="outline" size="sm">{q.active ? 'Retire' : 'Restore'}</SubmitButton>
              </ActionForm>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="rewards-admin" className="flex flex-col gap-4">
        <h2 id="rewards-admin" className="font-serif text-2xl">Rewards</h2>
        <details className="rounded-2xl border border-gold/40 p-5">
          <summary className="cursor-pointer text-sm text-primary">Add a reward</summary>
          <ActionForm action={createReward} resetOnSuccess className="pt-4">
            <Label htmlFor="r-name">Name</Label>
            <Input id="r-name" name="name" required maxLength={120} />
            <Label htmlFor="r-desc">Description</Label>
            <Textarea id="r-desc" name="description" required maxLength={1000} rows={3} />
            <Label htmlFor="r-cat">Category</Label>
            <select id="r-cat" name="category" required className={selectClass} defaultValue="invitation">
              <option value="invitation">Free invitation</option>
              <option value="discount">Package discount</option>
              <option value="upgrade">Upgrade</option>
              <option value="add_on">Add-on</option>
              <option value="extra_pages">Extra pages</option>
            </select>
            <Label htmlFor="r-cost">Cost in coins</Label>
            <Input id="r-cost" name="cost" type="number" min={1} max={100000} required />
            <SubmitButton>Create reward</SubmitButton>
          </ActionForm>
        </details>
        <ul className="flex flex-col divide-y divide-border rounded-2xl border border-border">
          {rewards.map((r) => (
            <li key={r.id} className={cn('flex items-center gap-3 p-4', !r.active && 'opacity-60')}>
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="truncate font-medium">{r.name}</span>
                <Coins value={r.cost} className="text-sm text-muted-foreground" />
              </div>
              <ActionForm action={toggleReward}>
                <input type="hidden" name="rewardId" value={r.id} />
                <input type="hidden" name="active" value={String(!r.active)} />
                <SubmitButton variant="outline" size="sm">{r.active ? 'Retire' : 'Restore'}</SubmitButton>
              </ActionForm>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
