import { useState, useRef, useEffect } from 'react'
import { Building2, ChevronDown, Check, Plus } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useOrgMemberships } from '../../hooks/useOrgMemberships'
import { useCurrentOrg } from '../../hooks/useCurrentOrg'
import { useQueryClient } from '@tanstack/react-query'
import { supabase } from '../../lib/supabase'

export function OrgSwitcher() {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const { data: memberships } = useOrgMemberships()
  const { data: currentOrg } = useCurrentOrg()
  const qc = useQueryClient()
  const navigate = useNavigate()

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (!ref.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  async function switchOrg(orgId: string) {
    setOpen(false)
    if (orgId === currentOrg?.id) return

    const { data: { session } } = await supabase.auth.getSession()
    if (!session) return

    await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/switch-org`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${session.access_token}`,
      },
      body: JSON.stringify({ orgId }),
    })

    // Invalidate everything to reload with new org context
    qc.invalidateQueries()
  }

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 px-2 py-1 rounded-lg hover:bg-canvas transition-colors"
      >
        <Building2 size={14} className="text-ink-muted" />
        <span className="text-xs font-medium text-ink truncate max-w-[120px]">
          {currentOrg?.name ?? 'No org'}
        </span>
        <ChevronDown size={12} className="text-ink-muted" />
      </button>

      {open && (
        <div className="absolute top-full mt-1 left-0 w-56 bg-surface border border-border rounded-xl shadow-lg overflow-hidden z-30">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-ink-muted px-3 pt-2 pb-1">
            Organizations
          </p>
          {(memberships ?? []).map(m => (
            <button
              key={m.id}
              onClick={() => switchOrg(m.org_id)}
              className="w-full flex items-center gap-2 px-3 py-2 hover:bg-canvas text-left transition-colors"
            >
              <Building2 size={14} className="text-ink-muted flex-shrink-0" />
              <span className="text-sm text-ink truncate flex-1">
                {m.organization?.name ?? m.org_id}
              </span>
              {m.org_id === currentOrg?.id && (
                <Check size={14} className="text-accent flex-shrink-0" />
              )}
            </button>
          ))}
          <div className="border-t border-border">
            <button
              onClick={() => { setOpen(false); navigate('/onboarding') }}
              className="w-full flex items-center gap-2 px-3 py-2 hover:bg-canvas text-left transition-colors text-accent"
            >
              <Plus size={14} className="flex-shrink-0" />
              <span className="text-sm font-medium">New organization</span>
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
