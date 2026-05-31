import { useState, type FormEvent } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { sanitizeError } from '../lib/errors'
import { Button } from '../components/ui/Button'

export function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    setLoading(false)
    if (error) {
      setError(sanitizeError(error, 'Invalid email or password.'))
    } else {
      navigate('/dashboard')
    }
  }

  return (
    <div className="min-h-screen flex">
      {/* Left panel — brand */}
      <div className="hidden lg:flex lg:w-[45%] relative overflow-hidden items-center justify-center"
        style={{
          background: 'linear-gradient(135deg, #4361EE 0%, #7C3AED 50%, #DB2777 100%)',
        }}
      >
        {/* Decorative shapes */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-[10%] left-[15%] w-64 h-64 rounded-full border-2 border-white" />
          <div className="absolute bottom-[15%] right-[10%] w-48 h-48 rounded-full border-2 border-white" />
          <div className="absolute top-[50%] left-[50%] w-96 h-96 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white" />
        </div>
        <div className="relative z-10 text-center px-12 max-w-md">
          <img src="/logo-skiru.svg" alt="Skiru" className="h-10 mx-auto mb-8 brightness-0 invert" />
          <h2 className="text-3xl font-light text-white mb-4" style={{ fontFamily: "'Instrument Serif', Georgia, serif" }}>
            Map your team's skills.<br />Close the gaps.
          </h2>
          <p className="text-white/70 text-sm leading-relaxed">
            Skiru helps agencies track competencies, identify skill gaps, and build stronger teams with data-driven insights.
          </p>
        </div>
      </div>

      {/* Right panel — form */}
      <div className="flex-1 bg-canvas flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          {/* Mobile logo */}
          <div className="flex items-center justify-center mb-8 lg:hidden">
            <img src="/logo-skiru.svg" alt="Skiru" className="h-9" />
          </div>

          {/* Card */}
          <div className="bg-surface border border-border rounded-2xl p-8 shadow-[0_8px_32px_rgba(0,0,0,0.06)]">
            <h1 className="text-2xl text-ink mb-1" style={{ fontFamily: "'Instrument Serif', Georgia, serif" }}>Welcome back</h1>
            <p className="text-sm text-ink-secondary mb-6">Sign in to your account to continue.</p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-ink-secondary mb-1.5">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="alice@novalutions.de"
                  className="w-full bg-canvas border border-border rounded-lg px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent transition-shadow"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-ink-secondary mb-1.5">Password</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-canvas border border-border rounded-lg px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent transition-shadow"
                />
              </div>
              {error && <p className="text-xs text-danger">{error}</p>}
              <Button type="submit" className="w-full justify-center" disabled={loading}>
                {loading ? 'Signing in...' : 'Sign in'}
              </Button>
            </form>

            <p className="text-sm text-ink-secondary text-center mt-6">
              Don't have an account?{' '}
              <Link to="/register" className="text-accent font-medium hover:underline">Sign up</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
