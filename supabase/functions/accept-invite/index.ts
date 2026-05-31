import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

import { getCorsHeaders } from '../_shared/cors.ts'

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

    const { inviteId, fullName } = await req.json()
    if (!inviteId || typeof inviteId !== 'string') {
      return new Response(JSON.stringify({ error: 'inviteId is required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const adminClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    )

    // Find the invite
    const { data: invite, error: invError } = await adminClient
      .from('org_invites')
      .select('*')
      .eq('id', inviteId)
      .eq('email', user.email)
      .is('accepted_at', null)
      .single()

    if (invError || !invite) {
      return new Response(JSON.stringify({ error: 'Invite not found or already accepted' }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Check not expired
    if (new Date(invite.expires_at) < new Date()) {
      return new Response(JSON.stringify({ error: 'Invite has expired' }), {
        status: 410,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Check not already a member
    const { data: existing } = await adminClient
      .from('org_memberships')
      .select('id')
      .eq('user_id', user.id)
      .eq('org_id', invite.org_id)
      .maybeSingle()

    if (existing) {
      return new Response(JSON.stringify({ error: 'Already a member of this organization' }), {
        status: 409,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const safeName = typeof fullName === 'string' ? fullName.trim().slice(0, 100) : ''

    // Create employee record
    const { data: employee, error: empError } = await adminClient
      .from('employees')
      .insert({
        org_id: invite.org_id,
        email: user.email,
        full_name: safeName || user.email?.split('@')[0] || 'User',
        hired_at: new Date().toISOString().split('T')[0],
      })
      .select()
      .single()

    if (empError) throw empError

    // Create membership
    const { error: memError } = await adminClient
      .from('org_memberships')
      .insert({
        user_id: user.id,
        org_id: invite.org_id,
        role: invite.role,
        employee_id: employee.id,
      })

    if (memError) throw memError

    // If user has no current org, set this one
    const { data: profile } = await adminClient
      .from('profiles')
      .select('org_id')
      .eq('id', user.id)
      .single()

    if (!profile?.org_id) {
      const { error: profError } = await adminClient
        .from('profiles')
        .update({
          org_id: invite.org_id,
          employee_id: employee.id,
          org_role: invite.role,
        })
        .eq('id', user.id)

      if (profError) throw profError
    }

    // Mark invite as accepted
    await adminClient
      .from('org_invites')
      .update({ accepted_at: new Date().toISOString() })
      .eq('id', inviteId)

    return new Response(JSON.stringify({ success: true, orgId: invite.org_id, employee }), {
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
