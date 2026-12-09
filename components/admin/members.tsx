import { adjustBalance, setMemberAccess, verifyMember } from '@/app/actions/staff'
import { ActionForm, SubmitButton } from '@/components/action-form'
import { Coins } from '@/components/lounge/coins'
import { EmptyState } from '@/components/lounge/page-heading'
import { StatusPill } from '@/components/lounge/status-pill'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { getAllMembers } from '@/lib/queries'

const selectClass =
  'h-9 rounded-md border border-input bg-transparent px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'

export async function Members({ viewerId, isAdmin }: { viewerId: string; isAdmin: boolean }) {
  const members = await getAllMembers()
  if (members.length === 0) return <EmptyState>No members yet.</EmptyState>

  return (
    <ul className="flex flex-col gap-4">
      {members.map((m) => (
        <li key={m.userId} className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex flex-col">
              <span className="font-medium">
                {m.name}
                {m.userId === viewerId ? <span className="ml-2 text-sm text-primary">(you)</span> : null}
              </span>
              <span className="text-sm text-muted-foreground">{m.email}</span>
              <span className="text-sm text-muted-foreground">
                Discord: {m.discordUsername ? `@${m.discordUsername}` : 'not provided'}
                {m.discordVerifiedAt ? ' · verified' : ''}
              </span>
            </div>
            <div className="flex flex-col items-end gap-2">
              <div className="flex gap-2">
                <StatusPill value={m.role} />
                <StatusPill value={m.status} />
              </div>
              <span className="text-sm">
                <Coins value={m.balance} />{' '}
                <span className="text-muted-foreground">({m.lifetimeEarned} lifetime)</span>
              </span>
            </div>
          </div>

          {m.status === 'pending' ? (
            <ActionForm action={verifyMember}>
              <input type="hidden" name="userId" value={m.userId} />
              <SubmitButton>
                {m.discordUsername ? `Verify @${m.discordUsername} as VIP` : 'Verify as VIP'}
              </SubmitButton>
            </ActionForm>
          ) : null}

          {isAdmin && m.userId !== viewerId ? (
            <div className="grid gap-4 border-t border-border pt-4 md:grid-cols-2">
              <ActionForm action={setMemberAccess}>
                <input type="hidden" name="userId" value={m.userId} />
                <div className="flex flex-wrap items-end gap-2">
                  <div className="flex flex-col gap-1">
                    <Label htmlFor={`role-${m.userId}`} className="text-xs">Role</Label>
                    <select id={`role-${m.userId}`} name="role" defaultValue={m.role} className={selectClass}>
                      <option value="member">Member</option>
                      <option value="moderator">Moderator</option>
                      <option value="admin">Admin</option>
                    </select>
                  </div>
                  <div className="flex flex-col gap-1">
                    <Label htmlFor={`status-${m.userId}`} className="text-xs">Status</Label>
                    <select id={`status-${m.userId}`} name="status" defaultValue={m.status} className={selectClass}>
                      <option value="pending">Pending</option>
                      <option value="active">Active</option>
                      <option value="suspended">Suspended</option>
                    </select>
                  </div>
                  <SubmitButton variant="outline" size="sm">Save access</SubmitButton>
                </div>
              </ActionForm>
              <ActionForm action={adjustBalance} resetOnSuccess>
                <input type="hidden" name="userId" value={m.userId} />
                <div className="flex flex-wrap items-end gap-2">
                  <div className="flex w-24 flex-col gap-1">
                    <Label htmlFor={`amt-${m.userId}`} className="text-xs">Coins (+/-)</Label>
                    <Input id={`amt-${m.userId}`} name="amount" type="number" step={1} required placeholder="50" />
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <Label htmlFor={`why-${m.userId}`} className="text-xs">Reason</Label>
                    <Input id={`why-${m.userId}`} name="reason" required maxLength={200} placeholder="Giveaway winner" />
                  </div>
                  <SubmitButton variant="outline" size="sm">Adjust</SubmitButton>
                </div>
              </ActionForm>
            </div>
          ) : null}
        </li>
      ))}
    </ul>
  )
}
