import Anthropic from 'npm:@anthropic-ai/sdk@^0.26.0'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

import { getCorsHeaders } from '../_shared/cors.ts'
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

    // Fetch org settings for premium check and API key fallback
    const { data: org } = await supabase.from('organizations').select('settings').single()
    const settings = (org?.settings ?? {}) as Record<string, unknown>
    if (!settings.premium_unlocked) {
      return new Response(JSON.stringify({ error: 'Premium subscription required' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const rateLimitResponse = await checkRateLimit(user.id, 'suggest-roles', corsHeaders)
    if (rateLimitResponse) return rateLimitResponse

    // Get existing roles to avoid duplicates
    const { data: existingRoles } = await supabase.from('roles').select('name')
    const existing = (existingRoles ?? []).map(r => r.name)

    // Get org industry context from skills
    const { data: skills } = await supabase.from('skills').select('name')
    const skillNames = (skills ?? []).map(s => s.name).slice(0, 30)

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
    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 500,
      tools: [{
        name: 'suggest_roles',
        description: 'Suggest roles for an organization',
        input_schema: {
          type: 'object' as const,
          properties: {
            roles: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  name: { type: 'string', description: 'Role title' },
                  description: { type: 'string', description: 'One-sentence description' },
                },
                required: ['name', 'description'],
              },
              description: '4-6 suggested roles',
            },
          },
          required: ['roles'],
        },
      }],
      tool_choice: { type: 'tool', name: 'suggest_roles' },
      messages: [{
        role: 'user',
        content: `Suggest 4-6 new roles for a digital agency / tech company.
The organization already has these roles: ${existing.join(', ') || 'none yet'}.
Their skill set includes: ${skillNames.join(', ') || 'general tech skills'}.
Suggest roles that complement the existing ones. Focus on practical, real-world job titles.
Do NOT suggest roles that already exist.`,
      }],
    })

    const toolBlock = message.content.find(b => b.type === 'tool_use')
    const result = toolBlock ? (toolBlock.input as { roles: { name: string; description: string }[] }) : { roles: [] }

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (err) {
    console.error(err)
    return new Response(
      JSON.stringify({ error: 'Failed to suggest roles' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
