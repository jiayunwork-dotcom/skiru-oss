import { z } from 'npm:zod'

export const generateRoleBody = z.object({
  roleName: z.string().min(1).max(100),
})

export const suggestSkillsBody = z.object({
  skillSetId: z.string().uuid(),
  skillSetName: z.string().min(1).max(100),
})

export const employeeSummaryBody = z.object({
  employeeId: z.string().uuid(),
})

export const createOrgBody = z.object({
  orgName: z.string().min(1).max(100),
  fullName: z.string().max(100).optional(),
})

export function parseBody<T>(schema: z.ZodType<T>, body: unknown, corsHeaders: Record<string, string>): T | Response {
  const result = schema.safeParse(body)
  if (!result.success) {
    return new Response(
      JSON.stringify({ error: 'Invalid input', details: result.error.issues.map(i => i.message) }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
  return result.data
}
