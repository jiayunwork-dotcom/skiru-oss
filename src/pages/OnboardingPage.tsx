import { useState, useEffect, type FormEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Building2, Mail, Zap } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { Button } from '../components/ui/Button'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useLoadDemoData } from '../hooks/useDemoData'

export function OnboardingPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const inviteParam = searchParams.get('invite')
  const qc = useQueryClient()

  const [mode, setMode] = useState<'choose' | 'create' | 'invites' | 'demo-offer'>(inviteParam ? 'invites' : 'choose')
  const [autoJoinChecked, setAutoJoinChecked] = useState(!!inviteParam)
  const { mutateAsync: loadDemo, isPending: loadingDemo } = useLoadDemoData()

  // Try auto-join by email domain on mount
  useEffect(() => {
    if (inviteParam) return
    ;(async () => {
      const { data: { session } } = await supabase.auth.getSession()
      const fullName = session?.user.user_metadata?.full_name ?? ''
      const { data } = await supabase.rpc('auto_join_by_domain', { p_full_name: fullName })
      if (data?.joined) {
        qc.invalidateQueries()
        navigate('/dashboard')
        return
      }
      setAutoJoinChecked(true)
    })()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="min-h-screen bg-canvas flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="flex items-center justify-center gap-2 mb-8">
          <div className="w-9 h-9 bg-accent rounded-xl flex items-center justify-center">
            <Zap size={18} className="text-white" />
          </div>
          <span className="text-xl font-bold text-ink">Skiru</span>
        </div>

        <div className="bg-surface border border-border rounded-xl p-8 shadow-sm">
          <h1 className="text-xl font-bold text-ink mb-1">Welcome!</h1>
          <p className="text-sm text-ink-secondary mb-6">Set up your workspace to get started.</p>

          {mode === 'choose' && !autoJoinChecked && (
            <div className="flex items-center justify-center py-8">
              <div className="animate-pulse text-sm text-ink-secondary">Checking your account…</div>
            </div>
          )}

          {mode === 'choose' && autoJoinChecked && (
            <div className="space-y-3">
              <button
                onClick={() => setMode('create')}
                className="w-full flex items-center gap-4 p-4 rounded-xl border-2 border-border hover:border-accent/30 transition-all text-left"
              >
                <div className="w-10 h-10 bg-accent/10 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Building2 size={20} className="text-accent" />
                </div>
                <div>
                  <p className="text-sm font-bold text-ink">Create an organization</p>
                  <p className="text-xs text-ink-secondary">Start fresh with your own workspace.</p>
                </div>
              </button>
              <button
                onClick={() => setMode('invites')}
                className="w-full flex items-center gap-4 p-4 rounded-xl border-2 border-border hover:border-accent/30 transition-all text-left"
              >
                <div className="w-10 h-10 bg-accent/10 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Mail size={20} className="text-accent" />
                </div>
                <div>
                  <p className="text-sm font-bold text-ink">I have an invite</p>
                  <p className="text-xs text-ink-secondary">Join an existing organization.</p>
                </div>
              </button>
            </div>
          )}

          {mode === 'create' && (
            <CreateOrgForm
              onSuccess={() => { qc.invalidateQueries(); setMode('demo-offer') }}
              onBack={() => setMode('choose')}
            />
          )}

          {mode === 'demo-offer' && (
            <div className="space-y-4 text-center">
              <div className="w-12 h-12 bg-accent/10 rounded-xl flex items-center justify-center mx-auto">
                <Building2 size={24} className="text-accent" />
              </div>
              <h2 className="text-lg font-bold text-ink">Organization created!</h2>
              <p className="text-sm text-ink-secondary">Want to explore Skiru with sample data? You can always remove it later.</p>
              <div className="space-y-2">
                <Button
                  className="w-full"
                  onClick={async () => { await loadDemo(); navigate('/dashboard') }}
                  disabled={loadingDemo}
                >
                  {loadingDemo ? 'Loading sample data...' : 'Load demo data & explore'}
                </Button>
                <button
                  onClick={() => navigate('/dashboard')}
                  className="w-full text-sm text-ink-secondary hover:text-ink py-2"
                >
                  Skip — start with a blank workspace
                </button>
              </div>
            </div>
          )}

          {mode === 'invites' && (
            <AcceptInviteForm
              inviteId={inviteParam}
              onSuccess={() => { qc.invalidateQueries(); navigate('/dashboard') }}
              onBack={() => setMode('choose')}
            />
          )}
        </div>
      </div>
    </div>
  )
}

function CreateOrgForm({ onSuccess, onBack }: { onSuccess: () => void; onBack: () => void }) {
  const [orgName, setOrgName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)

    const { data: { session } } = await supabase.auth.getSession()
    if (!session) { setError('Not authenticated'); setLoading(false); return }

    const fullName = session.user.user_metadata?.full_name ?? ''

    const { error: rpcError } = await supabase.rpc('create_organization', {
      p_org_name: orgName.trim(),
      p_full_name: fullName,
    })

    setLoading(false)

    if (rpcError) {
      setError(rpcError.message ?? 'Failed to create organization')
    } else {
      onSuccess()
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="text-xs font-semibold text-ink-secondary block mb-1">Organization name</label>
        <input
          type="text"
          value={orgName}
          onChange={e => setOrgName(e.target.value)}
          placeholder="e.g. Acme Engineering"
          required
          className="w-full bg-canvas border border-border rounded-lg px-3 py-2 text-sm text-ink focus:outline-none focus:border-accent"
        />
      </div>
      {error && <p className="text-xs text-danger">{error}</p>}
      <Button type="submit" disabled={loading} className="w-full">
        {loading ? 'Creating...' : 'Create organization'}
      </Button>
      <button type="button" onClick={onBack} className="w-full text-sm text-ink-secondary hover:text-ink text-center">
        Back
      </button>
    </form>
  )
}

function AcceptInviteForm({ onSuccess, onBack }: { inviteId?: string | null; onSuccess: () => void; onBack: () => void }) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const { data: invites, isPending } = useQuery({
    queryKey: ['my-invites'],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('get_my_invites')
      if (error) throw error
      return data ?? []
    },
  })

  async function handleAccept(id: string) {
    setError('')
    setLoading(true)

    const { data: { session } } = await supabase.auth.getSession()
    const fullName = session?.user.user_metadata?.full_name ?? ''

    const { error: rpcError } = await supabase.rpc('accept_invite', {
      p_invite_id: id,
      p_full_name: fullName,
    })

    setLoading(false)

    if (rpcError) {
      setError(rpcError.message ?? 'Failed to accept invite')
    } else {
      onSuccess()
    }
  }

  if (isPending) {
    return <div className="animate-pulse h-16 bg-canvas rounded-xl" />
  }

  const pendingInvites = invites ?? []

  if (pendingInvites.length === 0) {
    return (
      <div className="text-center space-y-4">
        <p className="text-sm text-ink-secondary">No pending invites found for your email.</p>
        <button onClick={onBack} className="text-sm text-accent font-medium hover:underline">
          Create an organization instead
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {error && <p className="text-xs text-danger">{error}</p>}
      {pendingInvites.map((inv: { id: string; org_id: string; org_name: string; role: string; expires_at: string }) => (
          <div key={inv.id} className="flex items-center justify-between p-4 bg-canvas rounded-xl">
            <div>
              <p className="text-sm font-medium text-ink">{inv.org_name}</p>
              <p className="text-xs text-ink-muted">Invited as {inv.role}</p>
            </div>
            <Button
              variant="secondary"
              onClick={() => handleAccept(inv.id)}
              disabled={loading}
            >
              {loading ? 'Joining...' : 'Join'}
            </Button>
          </div>
      ))}
      <button onClick={onBack} className="w-full text-sm text-ink-secondary hover:text-ink text-center">
        Back
      </button>
    </div>
  )
}
