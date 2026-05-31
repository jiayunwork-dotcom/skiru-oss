import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import type { ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'

type AuthState = 'loading' | 'no-session' | 'no-org' | 'ready'

export function RequireAuth({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>('loading')

  useEffect(() => {
    async function check(session: Session | null) {
      if (!session) { setState('no-session'); return }

      const { data: profile } = await supabase
        .from('profiles')
        .select('org_id')
        .eq('id', session.user.id)
        .single()

      setState(profile?.org_id ? 'ready' : 'no-org')
    }

    supabase.auth.getSession().then(({ data }) => check(data.session))
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      check(session)
    })
    return () => subscription.unsubscribe()
  }, [])

  if (state === 'loading') {
    return (
      <div className="min-h-screen bg-canvas flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-2 border-accent border-t-transparent rounded-full" />
      </div>
    )
  }

  if (state === 'no-session') return <Navigate to="/login" replace />
  if (state === 'no-org') return <Navigate to="/onboarding" replace />
  return <>{children}</>
}
