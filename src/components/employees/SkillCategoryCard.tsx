import { useState } from 'react'
import { ChevronDown, ChevronRight } from 'lucide-react'
import { ProficiencyIcon } from '../ui/ProficiencyIcon'
import { Tooltip } from '../ui/Tooltip'
import { SKILL_LEVELS } from '../../lib/skillLevels'
import type { SkillSetWithSkills, ProficiencyLevel } from '../../lib/types'

const avgLevelColor = (avg: number) =>
  avg >= 3 ? 'text-success' : avg >= 2 ? 'text-accent' : 'text-warning'

interface SkillCategoryCardProps {
  category: SkillSetWithSkills
  roleTargets?: Map<string, number>
  onRate?: (skillId: string, level: ProficiencyLevel, oldLevel: ProficiencyLevel) => void
  onManagerRate?: (skillId: string, level: ProficiencyLevel, oldLevel: ProficiencyLevel) => void
  onPeerRate?: (skillId: string, level: ProficiencyLevel, oldLevel: ProficiencyLevel) => void
  showPerception?: boolean
  showPeer?: boolean
}

const CIRCLE_SIZE = 26
const CIRCLE_GAP = 6 // gap between circles in px

function CircleRow({
  currentLevel,
  targetLevel,
  onClick,
}: {
  currentLevel: ProficiencyLevel
  targetLevel?: number
  onClick?: (level: ProficiencyLevel) => void
}) {
  return (
    <div className="flex items-center" style={{ gap: CIRCLE_GAP }}>
      {([0, 1, 2, 3, 4] as ProficiencyLevel[]).map(level => {
        const info = SKILL_LEVELS[level]
        const isActive = level <= currentLevel && currentLevel > 0
        // Show target ring on the circle matching the required level
        const isTarget = targetLevel != null && level === targetLevel
        return (
          <Tooltip key={level} content={
            <span>
              <strong>{info.label}</strong><br />{info.description}
              {isTarget && <><br /><span className="text-white/60">Role requires this level</span></>}
            </span>
          }>
            <button
              type="button"
              onClick={() => onClick?.(level)}
              disabled={!onClick}
              className={`flex items-center justify-center transition-all ${onClick ? 'cursor-pointer hover:scale-110' : 'cursor-default'}`}
              style={{
                width: CIRCLE_SIZE + (isTarget ? 6 : 0),
                height: CIRCLE_SIZE + (isTarget ? 6 : 0),
                opacity: isActive ? 1 : 0.25,
                filter: isActive ? 'none' : 'grayscale(1)',
              }}
            >
              <ProficiencyIcon
                level={level}
                targetLevel={isTarget ? targetLevel : undefined}
                currentLevel={currentLevel}
                size={CIRCLE_SIZE}
              />
            </button>
          </Tooltip>
        )
      })}
    </div>
  )
}

export function SkillCategoryCard({ category, roleTargets, onRate, onManagerRate, onPeerRate, showPerception, showPeer }: SkillCategoryCardProps) {
  const hasAnyManagerLevel = category.skills.some(s => s.manager_level != null)
  const hasAnyPeerLevel = category.skills.some(s => s.peer_level != null)
  const showDual = showPerception && (hasAnyManagerLevel || onManagerRate)
  const showPeerRow = showPeer && (hasAnyPeerLevel || onPeerRate)
  const hasActivity = category.avg_level > 0
  const [expanded, setExpanded] = useState(hasActivity)

  return (
    <div
      className={`bg-surface border border-border rounded-xl p-5 ${!hasActivity && !expanded ? 'opacity-50' : ''} ${!expanded ? 'cursor-pointer hover:opacity-70 transition-opacity' : ''}`}
      onClick={!expanded ? () => setExpanded(true) : undefined}
    >
      <div
        className="flex items-center justify-between mb-1 cursor-pointer select-none"
        onClick={expanded ? () => setExpanded(false) : undefined}
      >
        <div className="flex items-center gap-1.5">
          {expanded ? <ChevronDown size={14} className="text-ink-muted" /> : <ChevronRight size={14} className="text-ink-muted" />}
          <h3 className="text-sm font-bold text-ink">{category.name}</h3>
        </div>
        <span className={`text-sm font-bold ${avgLevelColor(category.avg_level)}`}>
          {category.avg_level.toFixed(1)} avg
        </span>
      </div>

      {!expanded && (
        <p className="text-xs text-ink-muted ml-5">{category.skills.length} skills · click to expand</p>
      )}

      {!expanded ? null : <>

      <div className="space-y-5">
        {category.skills.map(skill => {
          const mgrLevel = (skill.manager_level ?? 0) as ProficiencyLevel
          const peerLevel = (skill.peer_level ?? 0) as ProficiencyLevel
          const mgrGap = skill.manager_level != null ? skill.level - mgrLevel : null
          const peerGap = skill.peer_level != null ? skill.level - peerLevel : null

          return (
            <div key={skill.id} className="space-y-1.5">
              {/* Self rating row */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-ink flex-1 min-w-0 truncate" title={skill.name}>{skill.name}</span>
                <CircleRow
                  currentLevel={skill.level}
                  targetLevel={roleTargets?.get(skill.id)}
                  onClick={onRate ? (level) => onRate(skill.id, level, skill.level) : undefined}
                />
                <div className="flex items-center shrink-0 w-12 justify-end">
                  <span className="text-xs font-bold text-accent tabular-nums w-4 text-center">{skill.level}</span>
                  <span className="w-6 text-center text-xs">
                    {skill.trend === 'up' ? <span className="text-success">↑</span>
                    : skill.trend === 'down' ? <span className="text-danger">↓</span>
                    : skill.trend === 'new' ? <span className="text-accent text-[10px] font-semibold">NEW</span>
                    : null}
                  </span>
                </div>
              </div>

              {/* Manager rating row */}
              {showDual && (
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-semibold text-warning flex-1 min-w-0 text-right uppercase tracking-wide">Manager</span>
                  <CircleRow
                    currentLevel={mgrLevel}
                    targetLevel={roleTargets?.get(skill.id)}
                    onClick={onManagerRate ? (level) => onManagerRate(skill.id, level, mgrLevel) : undefined}
                  />
                  <div className="flex items-center shrink-0 w-12 justify-end">
                    <span className="text-xs font-bold text-warning tabular-nums w-4 text-center">{mgrLevel}</span>
                    <span className="w-6 text-center text-[10px] font-semibold">
                      {mgrGap !== null && mgrGap !== 0
                        ? <span className={mgrGap > 0 ? 'text-accent' : 'text-danger'}>{mgrGap > 0 ? `+${mgrGap}` : mgrGap}</span>
                        : mgrGap === 0 ? <span className="text-success">✓</span>
                        : null}
                    </span>
                  </div>
                </div>
              )}

              {/* Peer rating row */}
              {showPeerRow && (
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-semibold text-emerald-500 flex-1 min-w-0 text-right uppercase tracking-wide">Peer</span>
                  <CircleRow
                    currentLevel={peerLevel}
                    onClick={onPeerRate ? (level) => onPeerRate(skill.id, level, peerLevel) : undefined}
                  />
                  <div className="flex items-center shrink-0 w-12 justify-end">
                    <span className="text-xs font-bold text-emerald-500 tabular-nums w-4 text-center">{peerLevel}</span>
                    <span className="w-6 text-center text-[10px] font-semibold">
                      {peerGap !== null && peerGap !== 0
                        ? <span className={peerGap > 0 ? 'text-accent' : 'text-danger'}>{peerGap > 0 ? `+${peerGap}` : peerGap}</span>
                        : peerGap === 0 ? <span className="text-success">✓</span>
                        : null}
                    </span>
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>

      {(onRate || onManagerRate || onPeerRate) && (
        <p className="text-[10px] text-ink-muted mt-3">
          Click circles to rate
          {showDual && <> · <span className="text-warning">Manager</span></>}
          {showPeerRow && <> · <span className="text-emerald-500">Peer</span></>}
        </p>
      )}
      </>}
    </div>
  )
}
