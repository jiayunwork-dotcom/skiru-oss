import { useOrgMembers } from '../../hooks/useOrgInvites'
import { useRemoveMember } from '../../hooks/useOrgActions'
import { useCurrentOrg } from '../../hooks/useCurrentOrg'
import { Avatar } from '../ui/Avatar'
import { Badge } from '../ui/Badge'
import { UserMinus } from 'lucide-react'

interface Props {
  currentUserId?: string
  isAdmin?: boolean
}

export function MembersTable({ currentUserId, isAdmin }: Props) {
  const { data: members, isPending } = useOrgMembers()
  const { data: currentOrg } = useCurrentOrg()
  const { mutate: removeMember, isPending: removing } = useRemoveMember()

  if (isPending) {
    return <div className="animate-pulse h-24 bg-canvas rounded-xl" />
  }

  if (!members || members.length === 0) {
    return <p className="text-sm text-ink-muted">No members yet.</p>
  }

  function handleRemove(userId: string, name: string) {
    if (!currentOrg) return
    if (!window.confirm(`Remove ${name} from the organization? This will delete their employee record and all associated data.`)) return
    removeMember({ orgId: currentOrg.id, userId })
  }

  return (
    <div className="space-y-2">
      {members.map(m => {
        const emp = m.employee as Record<string, string | null> | null
        const isSelf = m.user_id === currentUserId
        const canRemove = isAdmin && !isSelf && m.role !== 'owner'
        return (
          <div key={m.id} className="flex items-center gap-3 px-4 py-3 bg-canvas rounded-xl">
            <Avatar
              name={emp?.full_name ?? 'User'}
              color={emp?.avatar_color ?? null}
              size="sm"
            />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-ink truncate">
                {emp?.full_name ?? 'Unknown'}
                {isSelf && <span className="text-xs text-ink-muted ml-1">(you)</span>}
              </p>
              <p className="text-xs text-ink-muted truncate">{emp?.email}</p>
            </div>
            <Badge variant={m.role === 'owner' ? 'danger' : m.role === 'admin' ? 'warning' : 'default'}>
              {m.role}
            </Badge>
            {canRemove && (
              <button
                onClick={() => handleRemove(m.user_id, emp?.full_name ?? 'this member')}
                disabled={removing}
                className="p-1.5 rounded-lg text-ink-muted hover:text-danger hover:bg-danger/10 transition-colors"
                title="Remove member"
              >
                <UserMinus size={14} />
              </button>
            )}
          </div>
        )
      })}
    </div>
  )
}
