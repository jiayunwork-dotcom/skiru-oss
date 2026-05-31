import Anthropic from 'npm:@anthropic-ai/sdk@^0.26.0'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

import { getCorsHeaders } from '../_shared/cors.ts'
import { suggestSkillsBody, parseBody } from '../_shared/schemas.ts'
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
    const parsed = parseBody(suggestSkillsBody, body, corsHeaders)
    if (parsed instanceof Response) return parsed
    const { skillSetId, skillSetName } = parsed

    // Fetch org settings for premium check and API key fallback
    const { data: org } = await supabase.from('organizations').select('settings').single()
    const settings = (org?.settings ?? {}) as Record<string, unknown>
    if (!settings.premium_unlocked) {
      return new Response(JSON.stringify({ error: 'Premium subscription required' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const rateLimitResponse = await checkRateLimit(user.id, 'suggest-skills', corsHeaders)
    if (rateLimitResponse) return rateLimitResponse

    // Get existing skills in this category
    const { data: existingSkills } = await supabase
      .from('skills')
      .select('name')
      .eq('skill_set_id', skillSetId)
      .order('name')

    const existingList = (existingSkills ?? []).map(s => s.name).join(', ')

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
      max_tokens: 512,
      tools: [
        {
          name: 'suggest_skills',
          description: 'Return a list of suggested skill names for the category',
          input_schema: {
            type: 'object' as const,
            properties: {
              skills: {
                type: 'array',
                items: { type: 'string' },
                description: 'List of 3-6 suggested skill names',
              },
            },
            required: ['skills'],
          },
        },
      ],
      tool_choice: { type: 'tool', name: 'suggest_skills' },
      messages: [{
        role: 'user',
        content: `You are a tech skills advisor. Suggest 3-6 additional skills for the "${skillSetName}" skill set in a software engineering skill matrix.

Existing skills in this skill set: ${existingList || 'none yet'}

Rules:
- Do NOT suggest skills that already exist.
- Keep names concise (1-3 words).
- Focus on practical, assessable skills.
- Order by importance.`,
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
