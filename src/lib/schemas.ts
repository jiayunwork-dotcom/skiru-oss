import { z } from 'zod'

// AI function inputs
export const generateRoleInput = z.object({
  roleName: z.string().min(1, 'Role name is required').max(100),
})

export const suggestSkillsInput = z.object({
  skillSetId: z.string().uuid('Invalid skill set ID'),
  skillSetName: z.string().min(1).max(100),
})

export const employeeSummaryInput = z.object({
  employeeId: z.string().uuid('Invalid employee ID'),
})

// suggest-roles has no user input (queries org data)

// Form schemas for future use
export const employeeSchema = z.object({
  full_name: z.string().min(1, 'Name is required').max(100),
  email: z.string().email('Invalid email address'),
  role: z.string().max(100).optional(),
  team: z.string().max(100).optional(),
})

export const skillSchema = z.object({
  name: z.string().min(1, 'Skill name is required').max(100),
  description: z.string().max(500).optional(),
})

export const teamSchema = z.object({
  name: z.string().min(1, 'Team name is required').max(100),
})

export const inviteSchema = z.object({
  email: z.string().email('Invalid email address'),
  role: z.enum(['admin', 'manager', 'member']),
})
