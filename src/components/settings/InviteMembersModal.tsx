import { useState, type FormEvent } from 'react'
import { X, Link as LinkIcon, Copy, Check } from 'lucide-react'
import { Button } from '../ui/Button'
import { useCreateInvite } from '../../hooks/useOrgInvites'

interface Props {
  open: boolean
  onClose: () => void
}

export function InviteMembersModal({ open, onClose }: Props) {
  const [role, setRole] = useState<'member' | 'admin'>('member')
  const [inviteLink, setInviteLink] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const { mutateAsync: createInvite, isPending, isError } = useCreateInvite()

  if (!open) return null

  function handleClose() {
    setInviteLink(null)
    setCopied(false)
    onClose()
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const result = await createInvite({ role })
    if (result?.id) {
      const link = `${window.location.origin}/register?invite=${result.id}`
      setInviteLink(link)
    } else {
      handleClose()
    }
  }

  async function copyLink() {
    if (!inviteLink) return
    await navigator.clipboard.writeText(inviteLink)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="fixed inset-0 z-50 animate-backdrop">
      <div className="absolute inset-0 bg-black/10 backdrop-blur-sm" onClick={handleClose} />
      <div className="relative z-10 h-full flex items-center justify-center pointer-events-none">
        <div className="pointer-events-auto bg-surface border border-border rounded-2xl w-full max-w-md p-6 shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-ink">{inviteLink ? 'Invite Link Ready' : 'Create Invite Link'}</h2>
            <button onClick={handleClose} className="text-ink-muted hover:text-ink">
              <X size={18} />
            </button>
          </div>

          {inviteLink ? (
            <div className="space-y-4">
              <p className="text-sm text-ink-secondary">
                Share this link to invite someone as <strong>{role}</strong>:
              </p>
              <div className="flex items-center gap-2">
                <input
                  readOnly
                  value={inviteLink}
                  className="flex-1 bg-canvas border border-border rounded-lg px-3 py-2 text-sm text-ink font-mono select-all"
                />
                <button
                  onClick={copyLink}
                  className="p-2 rounded-lg border border-border hover:bg-canvas transition-colors"
                  title="Copy link"
                >
                  {copied ? <Check size={16} className="text-accent" /> : <Copy size={16} className="text-ink-muted" />}
                </button>
              </div>
              <p className="text-xs text-ink-muted">This invite expires in 7 days. Anyone with the link can join.</p>
              <Button variant="secondary" onClick={handleClose} className="w-full">
                Done
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-ink-secondary block mb-1">Role</label>
                <div className="grid grid-cols-2 gap-2">
                  {(['member', 'admin'] as const).map(r => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setRole(r)}
                      className={`px-3 py-2 rounded-lg border-2 text-sm font-medium transition-all ${
                        role === r
                          ? 'border-accent bg-accent/5 text-accent'
                          : 'border-border text-ink-secondary hover:border-accent/30'
                      }`}
                    >
                      {r.charAt(0).toUpperCase() + r.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              {isError && (
                <p className="text-xs text-danger">Failed to create invite link.</p>
              )}

              <Button type="submit" disabled={isPending} className="w-full">
                <LinkIcon size={14} />
                {isPending ? 'Creating...' : 'Generate Invite Link'}
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
