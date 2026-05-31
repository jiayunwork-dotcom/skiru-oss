import { useState } from 'react'
import { Button } from '../ui/Button'
import { useSkills } from '../../hooks/useSkills'
import { useTeams } from '../../hooks/useTeams'
import { useCurrentOrg } from '../../hooks/useCurrentOrg'
import { useCreateSkillRequirement } from '../../hooks/useSkillRequirements'
import type { Priority } from '../../lib/types'

const PRIORITIES: Priority[] = ['critical', 'high', 'medium', 'low']

export function AddRequirementModal({ onClose }: { onClose: () => void }) {
  const { data: skills } = useSkills()
  const { data: teams } = useTeams()
  const { data: org } = useCurrentOrg()
  const create = useCreateSkillRequirement()

  const [skillId, setSkillId] = useState('')
  const [team, setTeam] = useState('')
  const [requiredCount, setRequiredCount] = useState(2)
  const [minLevel, setMinLevel] = useState(3)
  const [priority, setPriority] = useState<Priority>('high')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!skillId || !org?.id) return
    create.mutate(
      { orgId: org.id, skillId, team: team || null, requiredCount, minLevel, priority },
      { onSuccess: onClose }
    )
  }

  return (
    <div className="fixed inset-0 z-50 animate-backdrop">
      <div className="absolute inset-0 bg-black/10 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 h-full flex items-center justify-center pointer-events-none">
      <div className="pointer-events-auto bg-surface border border-border rounded-2xl shadow-xl w-full max-w-md animate-modal">
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <h2 className="text-lg font-bold text-ink">Add Skill Requirement</h2>

          {/* Skill select */}
          <div>
            <label className="block text-xs font-semibold text-ink-secondary mb-1">Skill</label>
            <select
              value={skillId}
              onChange={e => setSkillId(e.target.value)}
              required
              className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-ink"
            >
              <option value="">Select a skill…</option>
              {skills?.map(s => (
                <option key={s.id} value={s.id}>{s.name} ({s.skill_set_name})</option>
              ))}
            </select>
          </div>

          {/* Team select */}
          <div>
            <label className="block text-xs font-semibold text-ink-secondary mb-1">Team (optional)</label>
            <select
              value={team}
              onChange={e => setTeam(e.target.value)}
              className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-ink"
            >
              <option value="">All teams</option>
              {teams?.map(t => (
                <option key={t.id} value={t.name}>{t.name}</option>
              ))}
            </select>
          </div>

          {/* Required count & min level */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-ink-secondary mb-1">Required Count</label>
              <input
                type="number"
                min={1}
                max={50}
                value={requiredCount}
                onChange={e => setRequiredCount(Number(e.target.value))}
                className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-ink"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink-secondary mb-1">Min Level (1–4)</label>
              <input
                type="number"
                min={1}
                max={4}
                value={minLevel}
                onChange={e => setMinLevel(Number(e.target.value))}
                className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-ink"
              />
            </div>
          </div>

          {/* Priority */}
          <div>
            <label className="block text-xs font-semibold text-ink-secondary mb-1">Priority</label>
            <div className="flex gap-2">
              {PRIORITIES.map(p => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPriority(p)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold capitalize transition-colors ${
                    priority === p
                      ? 'bg-accent text-white'
                      : 'bg-surface border border-border text-ink-secondary hover:bg-border-light'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={!skillId || create.isPending}>
              {create.isPending ? 'Adding…' : 'Add Requirement'}
            </Button>
          </div>
        </form>
      </div>
      </div>
    </div>
  )
}
