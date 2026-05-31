import type { ProficiencyLevel } from './types'

export interface SkillLevelInfo {
  label: string
  description: string
}

export const SKILL_LEVELS: Record<ProficiencyLevel, SkillLevelInfo> = {
  0: {
    label: 'No Proficiency',
    description: 'No experience or knowledge in this skill area.',
  },
  1: {
    label: 'Beginner',
    description: 'Basic awareness and foundational knowledge. Can perform simple tasks with guidance.',
  },
  2: {
    label: 'Intermediate',
    description: 'Working knowledge. Can apply the skill independently on routine tasks.',
  },
  3: {
    label: 'Advanced',
    description: 'Deep understanding. Can handle complex problems and mentor others.',
  },
  4: {
    label: 'Expert',
    description: 'Mastery level. Recognized authority who drives best practices and innovation.',
  },
}
