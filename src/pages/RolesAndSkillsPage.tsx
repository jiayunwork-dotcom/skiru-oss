import { useState } from 'react'
import { Lightbulb, Layers, Briefcase } from 'lucide-react'
import { SkillsTab } from '../components/roles-skills/SkillsTab'
import { DomainsTab } from '../components/roles-skills/DomainsTab'
import { RolesTab } from '../components/roles-skills/RolesTab'

type Tab = 'skills' | 'domains' | 'roles'

const TABS: { key: Tab; label: string; icon: typeof Layers; description: string }[] = [
  { key: 'skills',  label: 'Skills',  icon: Lightbulb, description: 'Individual competencies with descriptions.' },
  { key: 'domains', label: 'Skill Sets', icon: Layers,    description: 'Group skills into skill sets.' },
  { key: 'roles',   label: 'Roles',   icon: Briefcase, description: 'Job roles with levels and skill requirements.' },
]

export function RolesAndSkillsPage() {
  const [tab, setTab] = useState<Tab>('skills')

  const activeTab = TABS.find(t => t.key === tab)!

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-ink tracking-tight">Roles & Skills</h1>
        <p className="text-sm text-ink-secondary mt-1">
          Define skills, organize them into skill sets, then build roles from those skills.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-4">
        <div className="flex gap-1 p-1 bg-canvas rounded-xl border border-border">
          {TABS.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                tab === key
                  ? 'bg-surface text-accent shadow-sm'
                  : 'text-ink-secondary hover:text-ink'
              }`}
            >
              <Icon size={15} />
              {label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 text-xs text-ink-muted">
          <span className="inline-block w-1 h-1 rounded-full bg-ink-muted" />
          {activeTab.description}
        </div>
      </div>

      {/* Tab content */}
      {tab === 'skills' && <SkillsTab />}
      {tab === 'domains' && <DomainsTab />}
      {tab === 'roles' && <RolesTab />}
    </div>
  )
}
