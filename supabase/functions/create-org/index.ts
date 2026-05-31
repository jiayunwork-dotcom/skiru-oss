import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

import { getCorsHeaders } from '../_shared/cors.ts'
import { createOrgBody, parseBody } from '../_shared/schemas.ts'

Deno.serve(async (req) => {
  const corsHeaders = getCorsHeaders(req)

  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // Verify auth
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // User client to get auth info
    const userClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: authHeader } } }
    )

    const { data: { user }, error: authError } = await userClient.auth.getUser()
    if (authError || !user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const body = await req.json()
    const parsed = parseBody(createOrgBody, body, corsHeaders)
    if (parsed instanceof Response) return parsed
    const safeName = parsed.orgName
    const safeFullName = parsed.fullName ?? ''

    // Service role client to bypass RLS (user has no org yet)
    const adminClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    )

    // Check user doesn't already have an org
    const { data: profile } = await adminClient
      .from('profiles')
      .select('org_id')
      .eq('id', user.id)
      .single()

    if (profile?.org_id) {
      return new Response(JSON.stringify({ error: 'User already belongs to an organization' }), {
        status: 409,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Generate slug from org name
    const baseSlug = safeName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
    const slug = `${baseSlug}-${crypto.randomUUID().slice(0, 6)}`

    // Create organization
    const { data: org, error: orgError } = await adminClient
      .from('organizations')
      .insert({ name: safeName, slug })
      .select()
      .single()

    if (orgError) throw orgError

    // Create employee record
    const { data: employee, error: empError } = await adminClient
      .from('employees')
      .insert({
        org_id: org.id,
        email: user.email,
        full_name: safeFullName || user.email?.split('@')[0] || 'User',
        role: 'Admin',
        hired_at: new Date().toISOString().split('T')[0],
      })
      .select()
      .single()

    if (empError) throw empError

    // Create org membership
    const { error: memError } = await adminClient
      .from('org_memberships')
      .insert({
        user_id: user.id,
        org_id: org.id,
        role: 'owner',
        employee_id: employee.id,
      })

    if (memError) throw memError

    // Update profile
    const { error: profError } = await adminClient
      .from('profiles')
      .update({
        org_id: org.id,
        employee_id: employee.id,
        org_role: 'owner',
      })
      .eq('id', user.id)

    if (profError) throw profError

    return new Response(JSON.stringify({ org, employee }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (err) {
    console.error(err)
    return new Response(
      JSON.stringify({ error: 'An internal error occurred. Please try again.' }),
      { status: 500, headers: { ...getCorsHeaders(req), 'Content-Type': 'application/json' } }
    )
  }
})
