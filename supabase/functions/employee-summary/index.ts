import Anthropic from 'npm:@anthropic-ai/sdk@^0.26.0'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

import { getCorsHeaders } from '../_shared/cors.ts'
import { employeeSummaryBody, parseBody } from '../_shared/schemas.ts'
import { checkRateLimit } from '../_shared/rate-limit.ts'

Deno.serve(async (req) => {
  const corsHeaders = getCorsHeaders(req)

  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: authHeader } } }
    )

    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const body = await req.json()
    const parsed = parseBody(employeeSummaryBody, body, corsHeaders)
    if (parsed instanceof Response) return parsed
    const { employeeId } = parsed

    // Fetch employee, their assessments, role requirements, and recent activity
    const [empRes, assessRes, , logRes] = await Promise.all([
      supabase.from('employees').select('*, roles(name, description)').eq('id', employeeId).single(),
      supabase.from('assessments').select('*, skills(name, skill_sets(name))').eq('employee_id', employeeId),
      supabase.from('skill_sets').select('id, name').order('sort_order'),
      supabase.from('activity_log').select('action, old_level, new_level, skills(name), created_at')
        .eq('employee_id', employeeId)
        .order('created_at', { ascending: false })
        .limit(20),
    ])

    if (empRes.error) throw empRes.error

    const emp = empRes.data
    const assessments = assessRes.data ?? []
    const recentActivity = logRes.data ?? []

    // Build skill profile text
    const skillsByCategory = new Map<string, { name: string; level: number }[]>()
    for (const a of assessments) {
      const skill = a.skills as Record<string, unknown> | null
      const catName = (skill?.skill_sets as Record<string, string> | null)?.name ?? 'Other'
      if (!skillsByCategory.has(catName)) skillsByCategory.set(catName, [])
      skillsByCategory.get(catName)!.push({ name: skill?.name ?? '?', level: a.level })
    }

    let skillProfile = ''
    for (const [cat, skills] of skillsByCategory) {
      skillProfile += `\n${cat}:\n`
      for (const s of skills.sort((a, b) => b.level - a.level)) {
        const label = ['None', 'Beginner', 'Intermediate', 'Advanced', 'Expert'][s.level]
        skillProfile += `  - ${s.name}: ${label} (${s.level}/4)\n`
      }
    }

    // Build recent changes text
    const recentChanges = recentActivity
      .filter(l => l.action === 'level_up' || l.action === 'new_skill')
      .slice(0, 10)
      .map(l => {
        const skillName = (l.skills as Record<string, string> | null)?.name ?? 'Unknown'
        if (l.action === 'new_skill') return `- Started tracking: ${skillName}`
        return `- ${skillName}: level ${l.old_level} → ${l.new_level}`
      })
      .join('\n')

    // Role info
    const empRoles = emp.roles as Record<string, string> | null
    const roleInfo = empRoles
      ? `Assigned Role: ${empRoles.name} — ${empRoles.description ?? 'No description'}`
      : 'No role assigned'

    // Fetch org settings for premium check and API key fallback
    const { data: org } = await supabase.from('organizations').select('settings').single()
    const settings = (org?.settings ?? {}) as Record<string, unknown>
    if (!settings.premium_unlocked) {
      return new Response(JSON.stringify({ error: 'Premium subscription required' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const rateLimitResponse = await checkRateLimit(user.id, 'employee-summary', corsHeaders)
    if (rateLimitResponse) return rateLimitResponse

    // Prefer server env var; fall back to org-stored key from Settings
    let apiKey = Deno.env.get('ANTHROPIC_API_KEY') ?? ''
    if (!apiKey) {
      apiKey = settings.ai_api_key as string ?? ''
    }
    if (!apiKey) {
      return new Response(JSON.stringify({ error: 'No AI API key configured. Add one in Settings.' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const anthropic = new Anthropic({ apiKey })

    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 1024,
      tools: [
        {
          name: 'generate_summary',
          description: 'Return a structured employee skill summary',
          input_schema: {
            type: 'object' as const,
            properties: {
              headline: {
                type: 'string',
                description: 'One-line professional headline (e.g. "Full-stack engineer with deep React expertise")',
              },
              strengths: {
                type: 'array',
                items: { type: 'string' },
                description: '2-4 key strengths based on highest-rated skills',
              },
              growth_areas: {
                type: 'array',
                items: { type: 'string' },
                description: '2-3 recommended areas for development',
              },
              recent_progress: {
                type: 'string',
                description: 'Brief summary of recent skill improvements (1-2 sentences)',
              },
              recommendation: {
                type: 'string',
                description: 'One actionable next step for this employee (1-2 sentences)',
              },
            },
            required: ['headline', 'strengths', 'growth_areas', 'recent_progress', 'recommendation'],
          },
        },
      ],
      tool_choice: { type: 'tool', name: 'generate_summary' },
      messages: [{
        role: 'user',
        content: `Generate a professional skill summary for this employee.

Name: ${emp.full_name}
Team: ${emp.team ?? 'Unassigned'}
${roleInfo}

Skill Profile:
${skillProfile || 'No skills assessed yet.'}

Recent Changes:
${recentChanges || 'No recent activity.'}

Instructions:
- Be specific and reference actual skill names and levels.
- Strengths should highlight their best areas.
- Growth areas should focus on skills below level 2, or gaps relative to their role requirements.
- Keep everything concise and actionable.`,
      }],
    })

    const toolUse = response.content.find((b) => b.type === 'tool_use')
    if (!toolUse || toolUse.type !== 'tool_use') {
      throw new Error('Unexpected Claude response format')
    }

    return new Response(JSON.stringify(toolUse.input), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (err) {
    console.error(err)
    return new Response(
      JSON.stringify({ error: 'An internal error occurred. Please try again.' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
