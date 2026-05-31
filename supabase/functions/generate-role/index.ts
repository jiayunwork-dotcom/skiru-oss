import Anthropic from 'npm:@anthropic-ai/sdk@^0.26.0'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

import { getCorsHeaders } from '../_shared/cors.ts'
import { generateRoleBody, parseBody } from '../_shared/schemas.ts'
import { checkRateLimit } from '../_shared/rate-limit.ts'

Deno.serve(async (req) => {
  const corsHeaders = getCorsHeaders(req)

  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // Auth check
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Create Supabase client with the user's JWT (inherits their RLS context)
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: authHeader } } }
    )

    // Verify user is authenticated
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const body = await req.json()
    const parsed = parseBody(generateRoleBody, body, corsHeaders)
    if (parsed instanceof Response) return parsed
    const { roleName } = parsed

    // Fetch org settings for premium check and API key fallback
    const { data: org } = await supabase.from('organizations').select('settings').single()
    const settings = (org?.settings ?? {}) as Record<string, unknown>
    if (!settings.premium_unlocked) {
      return new Response(JSON.stringify({ error: 'Premium subscription required' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const rateLimitResponse = await checkRateLimit(user.id, 'generate-role', corsHeaders)
    if (rateLimitResponse) return rateLimitResponse

    // Get the org's skills and categories (RLS restricts to user's org)
    const { data: skills, error: skillsError } = await supabase
      .from('skills')
      .select('id, name, skill_set_id, skill_sets(id, name)')
      .order('name')

    if (skillsError) throw skillsError

    const { data: categories } = await supabase
      .from('skill_sets')
      .select('id, name')
      .order('sort_order')

    const skillList = (skills ?? [])
      .map((s: Record<string, unknown>) => {
        const cat = s['skill_sets'] as { name: string } | null
        return `- ${s['name']} (id: ${s['id']}, category: ${cat?.name ?? 'Unknown'})`
      })
      .join('\n')

    const categoryList = (categories ?? [])
      .map((c: { id: string; name: string }) => `- ${c.name} (id: ${c.id})`)
      .join('\n')

    const prompt = `You are a tech startup HR assistant. Suggest skill requirements for the role: "${roleName}".

The organization has these existing skills:
${skillList}

The organization has these skill categories:
${categoryList}

Instructions:
- Prefer existing skills where they fit the role.
- Only suggest a new skill (skill_id: null) if it is clearly essential and not covered by existing skills.
- For new skills, assign the most appropriate skill_set_id from the category list above.
- Suggest 4–8 requirements total.
- min_level: 1 (beginner) to 4 (expert).
- priority: critical, high, medium, or low.`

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
          name: 'suggest_role_requirements',
          description: 'Return a description and skill requirements for the role',
          input_schema: {
            type: 'object' as const,
            properties: {
              description: {
                type: 'string',
                description: 'One-sentence description of the role',
              },
              requirements: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    skill_id: {
                      type: ['string', 'null'],
                      description: 'Existing skill UUID, or null for a new skill',
                    },
                    skill_name: { type: 'string' },
                    skill_set_id: {
                      type: ['string', 'null'],
                      description: 'Required when skill_id is null — the category UUID for the new skill',
                    },
                    min_level: { type: 'integer', minimum: 1, maximum: 4 },
                    priority: {
                      type: 'string',
                      enum: ['critical', 'high', 'medium', 'low'],
                    },
                  },
                  required: ['skill_id', 'skill_name', 'skill_set_id', 'min_level', 'priority'],
                },
              },
            },
            required: ['description', 'requirements'],
          },
        },
      ],
      tool_choice: { type: 'tool', name: 'suggest_role_requirements' },
      messages: [{ role: 'user', content: prompt }],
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
