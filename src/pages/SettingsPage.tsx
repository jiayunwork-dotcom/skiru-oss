import { useState, useEffect } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useI18nStore, useT, type Locale } from '../lib/i18n'
import { Globe, Users, Building2, UserPlus, Database, Trash2, LogOut, Download, Upload, Shield, X, Plus, Crown, Key, Eye, EyeOff } from 'lucide-react'
import { useCurrentOrg, useUpdateOrgSettings } from '../hooks/useCurrentOrg'
import { MembersTable } from '../components/settings/MembersTable'
import { InviteMembersModal } from '../components/settings/InviteMembersModal'
import { useOrgInvites } from '../hooks/useOrgInvites'
import { useLoadDemoData, useRemoveDemoData } from '../hooks/useDemoData'
import { useLeaveOrg } from '../hooks/useOrgActions'
import { Button } from '../components/ui/Button'
import { supabase } from '../lib/supabase'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useAuthEmployee } from '../hooks/useAuthEmployee'

const LANGUAGES: { code: Locale; label: string; flag: string }[] = [
  { code: 'en', label: 'English', flag: '🇬🇧' },
  { code: 'de', label: 'Deutsch', flag: '🇩🇪' },
]

export function SettingsPage() {
  const { locale, setLocale } = useI18nStore()
  const t = useT()
  const { data: currentOrg } = useCurrentOrg()
  const { data: invites } = useOrgInvites()
  const [inviteOpen, setInviteOpen] = useState(false)
  const { mutate: loadDemo, isPending: loadingDemo } = useLoadDemoData()
  const { mutate: removeDemo, isPending: removingDemo } = useRemoveDemoData()
  const { mutate: leaveOrg, isPending: leavingOrg } = useLeaveOrg()
  const { mutate: updateSettings } = useUpdateOrgSettings()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [searchParams, setSearchParams] = useSearchParams()
  const upgradeStatus = searchParams.get('upgrade')
  const [userId, setUserId] = useState<string>('')
  const [domainInput, setDomainInput] = useState('')
  const [premiumCode, setPremiumCode] = useState('')
  const [premiumError, setPremiumError] = useState('')
  const [aiKeyInput, setAiKeyInput] = useState('')
  const [showAiKey, setShowAiKey] = useState(false)
  const [aiKeySaved, setAiKeySaved] = useState(false)
  const { employee: authEmployee } = useAuthEmployee()
  const hasDemoData = (currentOrg as Record<string, unknown> | undefined)?.has_demo_data === true
  const isAdmin = authEmployee?.org_role === 'owner' || authEmployee?.org_role === 'admin'
  const orgSettings = (currentOrg?.settings ?? {}) as Record<string, unknown>
  const allowedDomains: string[] = orgSettings.allowed_domains as string[] ?? []
  const isPremium = orgSettings.premium_unlocked === true
  const savedAiKey = (orgSettings.ai_api_key as string) ?? ''

  const [redeemingCode, setRedeemingCode] = useState(false)

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) setUserId(data.user.id)
    })
  }, [])

  useEffect(() => {
    if (upgradeStatus === 'success') {
      queryClient.invalidateQueries({ queryKey: ['current-org'] })
      setSearchParams({}, { replace: true })
    } else if (upgradeStatus === 'cancelled') {
      setSearchParams({}, { replace: true })
    }
  }, [upgradeStatus, queryClient, setSearchParams])

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-ink tracking-tight">{t('settings.title')}</h1>
        <p className="text-sm text-ink-secondary mt-1">{t('settings.subtitle')}</p>
      </div>

      <div className="bg-surface border border-border rounded-xl p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center">
            <Globe size={16} className="text-accent" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-ink">{t('settings.language')}</h2>
            <p className="text-xs text-ink-secondary">{t('settings.languageDesc')}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {LANGUAGES.map(lang => (
            <button
              key={lang.code}
              onClick={() => setLocale(lang.code)}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl border-2 text-left transition-all ${
                locale === lang.code
                  ? 'border-accent bg-accent/5'
                  : 'border-border hover:border-accent/30 hover:bg-canvas'
              }`}
            >
              <span className="text-2xl">{lang.flag}</span>
              <div>
                <p className={`text-sm font-semibold ${locale === lang.code ? 'text-accent' : 'text-ink'}`}>
                  {lang.label}
                </p>
                <p className="text-[10px] text-ink-muted uppercase">{lang.code}</p>
              </div>
              {locale === lang.code && (
                <span className="ml-auto w-2 h-2 rounded-full bg-accent" />
              )}
            </button>
          ))}
        </div>
      </div>
      {/* Organization */}
      <div className="bg-surface border border-border rounded-xl p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center">
            <Building2 size={16} className="text-accent" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-ink">Organization</h2>
            <p className="text-xs text-ink-secondary">Manage your organization settings.</p>
          </div>
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between px-4 py-3 bg-canvas rounded-xl">
            <div>
              <p className="text-sm font-medium text-ink">{currentOrg?.name ?? 'No org'}</p>
              <p className="text-xs text-ink-muted">{currentOrg?.slug}</p>
            </div>
          </div>
          {currentOrg && (
            <button
              onClick={() => {
                if (!window.confirm(`Leave "${currentOrg.name}"? Your employee record and associated data will be deleted.`)) return
                leaveOrg(currentOrg.id, { onSuccess: () => navigate('/onboarding') })
              }}
              disabled={leavingOrg}
              className="flex items-center gap-2 text-sm text-danger hover:text-danger/80 transition-colors mt-2"
            >
              <LogOut size={14} />
              {leavingOrg ? 'Leaving...' : 'Leave organization'}
            </button>
          )}
        </div>
      </div>

      {/* Allowed Domains */}
      <div className="bg-surface border border-border rounded-xl p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center">
            <Shield size={16} className="text-accent" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-ink">Auto-Join Domains</h2>
            <p className="text-xs text-ink-secondary">Users with these email domains will automatically join your organization on sign-up.</p>
          </div>
        </div>
        <div className="space-y-3">
          {allowedDomains.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {allowedDomains.map(domain => (
                <span key={domain} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-canvas border border-border rounded-lg text-sm text-ink">
                  @{domain}
                  <button
                    onClick={() => updateSettings({ allowed_domains: allowedDomains.filter(d => d !== domain) })}
                    className="text-ink-muted hover:text-danger transition-colors"
                  >
                    <X size={12} />
                  </button>
                </span>
              ))}
            </div>
          )}
          <form
            onSubmit={e => {
              e.preventDefault()
              const d = domainInput.trim().toLowerCase().replace(/^@/, '')
              if (!d || allowedDomains.includes(d)) return
              updateSettings({ allowed_domains: [...allowedDomains, d] })
              setDomainInput('')
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={domainInput}
              onChange={e => setDomainInput(e.target.value)}
              placeholder="company.com"
              className="flex-1 bg-canvas border border-border rounded-lg px-3 py-2 text-sm text-ink focus:outline-none focus:border-accent"
            />
            <Button type="submit" variant="secondary" disabled={!domainInput.trim()}>
              <Plus size={14} /> Add
            </Button>
          </form>
        </div>
      </div>

      {/* Members */}
      <div className="bg-surface border border-border rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center">
              <Users size={16} className="text-accent" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-ink">Members</h2>
              <p className="text-xs text-ink-secondary">People in your organization.</p>
            </div>
          </div>
          {isAdmin && (
            <Button variant="secondary" onClick={() => setInviteOpen(true)}>
              <UserPlus size={14} />
              Invite
            </Button>
          )}
        </div>
        <MembersTable currentUserId={userId} isAdmin={isAdmin} />
        {invites && invites.length > 0 && (
          <div className="mt-4">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-ink-muted mb-2">Pending Invites</p>
            {invites.map(inv => (
              <div key={inv.id} className="flex items-center justify-between px-4 py-2 bg-canvas rounded-lg mb-1">
                <span className="text-sm text-ink font-mono text-xs">{inv.id.slice(0, 8)}…</span>
                <span className="text-xs text-ink-muted">{inv.role}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Demo Data */}
      <div className="bg-surface border border-border rounded-xl p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center">
            <Database size={16} className="text-accent" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-ink">Demo Data</h2>
            <p className="text-xs text-ink-secondary">
              {hasDemoData
                ? 'Demo data is loaded. Remove it when you\'re ready to use real data.'
                : 'Load sample employees, skills, and assessments to explore Skiru.'}
            </p>
          </div>
        </div>
        {hasDemoData ? (
          <Button
            variant="secondary"
            onClick={() => {
              if (window.confirm('Remove all demo data? Your real data will not be affected.')) {
                removeDemo()
              }
            }}
            disabled={removingDemo}
          >
            <Trash2 size={14} />
            {removingDemo ? 'Removing...' : 'Remove Demo Data'}
          </Button>
        ) : (
          <Button
            variant="secondary"
            onClick={() => {
              if (window.confirm('Load sample data? This will add demo employees, skills, and assessments.')) {
                loadDemo()
              }
            }}
            disabled={loadingDemo}
          >
            <Database size={14} />
            {loadingDemo ? 'Loading...' : 'Load Demo Data'}
          </Button>
        )}
      </div>

      {/* Premium Tier */}
      {isAdmin && (
        <div className="bg-surface border border-border rounded-xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${isPremium ? 'bg-amber-500/10' : 'bg-accent/10'}`}>
              <Crown size={16} className={isPremium ? 'text-amber-500' : 'text-accent'} />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold text-ink">Premium</h2>
                {isPremium && (
                  <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-amber-500/10 text-amber-600 rounded-full">
                    Active
                  </span>
                )}
              </div>
              <p className="text-xs text-ink-secondary">
                {isPremium
                  ? 'Premium features are unlocked for your organization.'
                  : 'Subscribe to unlock AI-powered features.'}
              </p>
            </div>
          </div>
          {!isPremium && (
            <div className="space-y-4">
              <Button
                variant="primary"
                disabled={redeemingCode}
                onClick={async () => {
                  setRedeemingCode(true)
                  setPremiumError('')
                  try {
                    const { data, error } = await supabase.functions.invoke('create-checkout')
                    if (error) throw error
                    if (data?.url) {
                      window.location.href = data.url
                    } else {
                      setPremiumError('Could not start checkout. Please try again.')
                    }
                  } catch {
                    setPremiumError('Something went wrong. Please try again.')
                  } finally {
                    setRedeemingCode(false)
                  }
                }}
              >
                <Crown size={14} />
                {redeemingCode ? 'Redirecting…' : 'Subscribe to Premium'}
              </Button>

              <details className="group">
                <summary className="text-xs text-ink-muted cursor-pointer hover:text-ink-secondary">
                  Have a premium code?
                </summary>
                <form
                  onSubmit={async e => {
                    e.preventDefault()
                    setPremiumError('')
                    setRedeemingCode(true)
                    try {
                      const { data, error } = await supabase.rpc('redeem_premium_code', { code: premiumCode.trim() })
                      if (error) throw error
                      if (data === true) {
                        setPremiumCode('')
                        queryClient.invalidateQueries({ queryKey: ['current-org'] })
                      } else {
                        setPremiumError('Invalid premium code.')
                      }
                    } catch {
                      setPremiumError('Something went wrong. Please try again.')
                    } finally {
                      setRedeemingCode(false)
                    }
                  }}
                  className="flex gap-2 mt-2"
                >
                  <input
                    type="text"
                    value={premiumCode}
                    onChange={e => { setPremiumCode(e.target.value); setPremiumError('') }}
                    placeholder="Enter premium code"
                    className="flex-1 bg-canvas border border-border rounded-lg px-3 py-2 text-sm text-ink font-mono focus:outline-none focus:border-accent"
                  />
                  <Button type="submit" variant="secondary" disabled={!premiumCode.trim() || redeemingCode}>
                    {redeemingCode ? 'Checking…' : 'Redeem'}
                  </Button>
                </form>
              </details>

              {premiumError && (
                <p className="text-xs text-danger">{premiumError}</p>
              )}
            </div>
          )}
        </div>
      )}

      {/* AI API Key (Premium only) */}
      {isAdmin && (
        <div className={`bg-surface border border-border rounded-xl p-6 relative ${!isPremium ? 'opacity-60' : ''}`}>
          {!isPremium && (
            <div className="absolute inset-0 bg-surface/50 rounded-xl z-10 flex items-center justify-center backdrop-blur-[1px]">
              <div className="flex items-center gap-2 px-4 py-2 bg-canvas border border-border rounded-lg shadow-sm">
                <Crown size={14} className="text-amber-500" />
                <span className="text-sm font-medium text-ink">Premium feature</span>
              </div>
            </div>
          )}
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center">
              <Key size={16} className="text-accent" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-ink">AI API Key</h2>
              <p className="text-xs text-ink-secondary">
                {savedAiKey
                  ? 'Your AI key is configured. AI-powered features are enabled.'
                  : 'Add an OpenAI or Anthropic API key to enable AI-powered features like role suggestions.'}
              </p>
            </div>
          </div>
          {savedAiKey && !aiKeySaved ? (
            <div className="space-y-3">
              <div className="flex items-center gap-2 px-4 py-3 bg-canvas rounded-xl">
                <Key size={14} className="text-ink-muted" />
                <span className="text-sm text-ink font-mono">
                  {showAiKey ? savedAiKey : `${savedAiKey.slice(0, 7)}${'•'.repeat(20)}${savedAiKey.slice(-4)}`}
                </span>
                <button
                  onClick={() => setShowAiKey(!showAiKey)}
                  className="ml-auto text-ink-muted hover:text-ink transition-colors"
                >
                  {showAiKey ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  onClick={() => setAiKeyInput(savedAiKey)}
                >
                  Change Key
                </Button>
                <Button
                  variant="ghost"
                  className="text-danger hover:text-danger/80"
                  onClick={() => {
                    if (!window.confirm('Remove AI API key? AI-powered features will be disabled.')) return
                    updateSettings({ ai_api_key: '' })
                  }}
                >
                  <Trash2 size={14} /> Remove
                </Button>
              </div>
            </div>
          ) : (
            <form
              onSubmit={e => {
                e.preventDefault()
                const key = aiKeyInput.trim()
                if (!key) return
                updateSettings({ ai_api_key: key })
                setAiKeyInput('')
                setAiKeySaved(true)
                setTimeout(() => setAiKeySaved(false), 2000)
              }}
              className="space-y-2"
            >
              {aiKeySaved ? (
                <p className="text-sm text-emerald-600 font-medium">Key saved successfully.</p>
              ) : (
                <div className="flex gap-2">
                  <input
                    type={showAiKey ? 'text' : 'password'}
                    value={aiKeyInput}
                    onChange={e => setAiKeyInput(e.target.value)}
                    placeholder="sk-... or anthropic key"
                    className="flex-1 bg-canvas border border-border rounded-lg px-3 py-2 text-sm text-ink font-mono focus:outline-none focus:border-accent"
                  />
                  <button
                    type="button"
                    onClick={() => setShowAiKey(!showAiKey)}
                    className="px-2 text-ink-muted hover:text-ink transition-colors"
                  >
                    {showAiKey ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                  <Button type="submit" variant="primary" disabled={!aiKeyInput.trim()}>
                    Save
                  </Button>
                </div>
              )}
              {aiKeyInput && !savedAiKey && (
                <button
                  type="button"
                  onClick={() => setAiKeyInput('')}
                  className="text-xs text-ink-muted hover:text-ink transition-colors"
                >
                  Cancel
                </button>
              )}
            </form>
          )}
        </div>
      )}

      {/* Export / Import */}
      <div className="bg-surface border border-border rounded-xl p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center">
            <Download size={16} className="text-accent" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-ink">Export & Import</h2>
            <p className="text-xs text-ink-secondary">Export your organisation data as JSON or import from a previous export.</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button
            variant="secondary"
            onClick={async () => {
              const [empRes, catRes, skillRes, assessRes, roleRes] = await Promise.all([
                supabase.from('employees').select('*'),
                supabase.from('skill_sets').select('*'),
                supabase.from('skills').select('*'),
                supabase.from('assessments').select('*'),
                supabase.from('roles').select('*, skill_sets:role_skill_sets(*)'),
              ])
              const payload = {
                exported_at: new Date().toISOString(),
                employees: empRes.data ?? [],
                skill_sets: catRes.data ?? [],
                skills: skillRes.data ?? [],
                assessments: assessRes.data ?? [],
                roles: roleRes.data ?? [],
              }
              const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
              const url = URL.createObjectURL(blob)
              const a = document.createElement('a')
              a.href = url
              a.download = `skiru-export-${new Date().toISOString().slice(0, 10)}.json`
              a.click()
              URL.revokeObjectURL(url)
            }}
          >
            <Download size={14} /> Export JSON
          </Button>
          <Button
            variant="secondary"
            onClick={() => {
              const input = document.createElement('input')
              input.type = 'file'
              input.accept = '.json'
              input.onchange = async (e) => {
                const file = (e.target as HTMLInputElement).files?.[0]
                if (!file) return
                try {
                  const text = await file.text()
                  const data = JSON.parse(text)
                  if (!data.employees || !data.skills) {
                    alert('Invalid export file. Must contain employees and skills.')
                    return
                  }
                  if (!window.confirm(`Import ${data.employees.length} employees, ${data.skills.length} skills, and ${data.assessments?.length ?? 0} assessments? This will add to your existing data.`)) return

                  if (data.skill_sets?.length) {
                    await supabase.from('skill_sets').upsert(data.skill_sets, { onConflict: 'id' })
                  }
                  if (data.skills?.length) {
                    await supabase.from('skills').upsert(data.skills, { onConflict: 'id' })
                  }
                  if (data.employees?.length) {
                    await supabase.from('employees').upsert(data.employees, { onConflict: 'id' })
                  }
                  if (data.assessments?.length) {
                    await supabase.from('assessments').upsert(data.assessments, { onConflict: 'id' })
                  }
                  alert('Import complete! Refresh to see updated data.')
                  window.location.reload()
                } catch {
                  alert('Failed to parse import file.')
                }
              }
              input.click()
            }}
          >
            <Upload size={14} /> Import JSON
          </Button>
        </div>
      </div>

      <InviteMembersModal open={inviteOpen} onClose={() => setInviteOpen(false)} />

      <p className="text-center text-xs text-ink-muted py-4">
        Developed with ❤️ by{' '}
        <a href="https://www.novalutions.de" target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">
          novalutions
        </a>
      </p>
    </div>
  )
}
