export type ProficiencyLevel = 0 | 1 | 2 | 3 | 4

export type AssessmentType = 'self' | 'manager' | 'peer'
export type Priority = 'critical' | 'high' | 'medium' | 'low'
export type RoleLevel = 'junior' | 'intermediate' | 'expert' | 'manager'
export type ActivityAction = 'level_up' | 'certification' | 'new_skill' | 'assessment'

export interface Organization {
  id: string
  name: string
  slug: string
  logo_url: string | null
  settings: Record<string, unknown>
  created_at: string
}

export interface Employee {
  id: string
  org_id: string
  email: string
  full_name: string
  role: string | null
  role_id: string | null
  level: RoleLevel | null
  manager_id: string | null
  is_manager: boolean
  team: string | null
  team_id: string | null
  avatar_color: string | null
  hired_at: string | null
  is_active: boolean
  created_at: string
}

export interface SkillSet {
  id: string
  org_id: string
  name: string
  sort_order: number
  created_at: string
}

export type SkillType = 'general' | 'job_specific'

export interface Skill {
  id: string
  skill_set_id: string
  org_id: string
  name: string
  sort_order: number
  is_focus: boolean
  skill_type: SkillType
  description: string | null
  created_at: string
}

export interface Assessment {
  id: string
  employee_id: string
  skill_id: string
  level: ProficiencyLevel
  assessed_by: string | null
  assessment_type: AssessmentType
  is_published: boolean
  notes: string | null
  assessed_at: string
}

export interface SkillRequirement {
  id: string
  org_id: string
  skill_id: string
  team: string | null
  required_count: number
  min_level: number
  priority: Priority
  created_at: string
}

export interface ActivityLogEntry {
  id: string
  org_id: string
  employee_id: string
  action: ActivityAction
  skill_id: string | null
  old_level: number | null
  new_level: number | null
  metadata: Record<string, unknown> | null
  created_at: string
  employee?: Pick<Employee, 'id' | 'full_name' | 'avatar_color'>
  skill?: Pick<Skill, 'id' | 'name'>
}

export interface Profile {
  id: string
  org_id: string | null
  employee_id: string | null
  org_role: 'owner' | 'admin' | 'member' | null
}

export interface OrgMembership {
  id: string
  user_id: string
  org_id: string
  role: 'owner' | 'admin' | 'member'
  employee_id: string | null
  created_at: string
  organization?: Organization
}

export interface OrgInvite {
  id: string
  org_id: string
  email: string | null
  role: 'admin' | 'member'
  invited_by: string | null
  accepted_at: string | null
  expires_at: string
  created_at: string
}

// Computed view types
export interface SkillSetStrength {
  skill_set_id: string
  name: string
  org_id: string
  strength_pct: number
}

export interface GapAnalysisRow {
  requirement_id: string
  org_id: string
  skill_name: string
  skill_set_name: string
  team: string | null
  required_count: number
  priority: Priority
  min_level: number
  available_count: number
}

// Rich UI types
export interface EmployeeWithCoverage extends Employee {
  coverage_pct: number
  role_fit_pct?: number | null
}

export interface SkillWithLevel extends Skill {
  level: ProficiencyLevel
  manager_level?: ProficiencyLevel
  manager_level_all?: ProficiencyLevel
  peer_level?: ProficiencyLevel
  trend?: 'up' | 'down' | 'new' | null
}

export interface SkillSetWithSkills extends SkillSet {
  skills: SkillWithLevel[]
  avg_level: number
}

export interface MatrixEmployee extends Employee {
  assessments: Record<string, ProficiencyLevel> // skill_id → level
}

export interface MatrixData {
  employees: MatrixEmployee[]
  skills: (Skill & { skill_set_name: string })[]
  teamAverage: Record<string, number> // skill_id → avg level
}

// Roles
export interface Role {
  id: string
  org_id: string
  name: string
  description: string | null
  created_at: string
}

export interface RoleSkillSet {
  id: string
  role_id: string
  skill_set_id: string
  priority: Priority
}

export interface RoleWithSkillSets extends Role {
  skill_sets: (RoleSkillSet & { skill_set: SkillSet })[]
}

// Certificates
export type CertificateStatus = 'active' | 'expiring_soon' | 'expired' | 'renewed'

export interface Certificate {
  id: string
  org_id: string
  employee_id: string
  skill_id: string | null
  name: string
  issuer: string
  credential_id: string | null
  issued_at: string
  expires_at: string | null
  status: CertificateStatus
  notes: string | null
  created_at: string
}

export interface CertificateWithStatus extends Certificate {
  employee_name: string
  avatar_color: string | null
  computed_status: CertificateStatus
  days_until_expiry: number | null
}

// Used in the AddRoleModal (before saving)
export interface RoleSkillSetInput {
  skill_set_id: string
  skill_set_name: string
  priority: Priority
}
