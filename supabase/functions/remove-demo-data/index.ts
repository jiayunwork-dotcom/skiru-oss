import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

import { getCorsHeaders } from '../_shared/cors.ts'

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

    // Service role admin client
    const adminClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    )

    // Get user's org_id from profiles
    const { data: profile, error: profileError } = await adminClient
      .from('profiles')
      .select('org_id')
      .eq('id', user.id)
      .single()

    if (profileError || !profile?.org_id) {
      return new Response(JSON.stringify({ error: 'User has no organization' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const orgId = profile.org_id

    // Query demo_data_manifest for all records in this org
    const { data: manifestRows, error: manifestReadError } = await adminClient
      .from('demo_data_manifest')
      .select('table_name, record_id')
      .eq('org_id', orgId)

    if (manifestReadError) throw manifestReadError

    if (!manifestRows || manifestRows.length === 0) {
      return new Response(JSON.stringify({ success: true, message: 'No demo data found', deleted: {} }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Group IDs by table
    const byTable: Record<string, string[]> = {}
    for (const row of manifestRows) {
      if (!byTable[row.table_name]) byTable[row.table_name] = []
      byTable[row.table_name].push(row.record_id)
    }

    const deleted: Record<string, number> = {}

    // Find employee IDs linked to real auth users (profiles) — must not be deleted
    const demoEmployeeIds = byTable['employees'] ?? []
    let safeToDeleteEmployeeIds = demoEmployeeIds

    if (demoEmployeeIds.length > 0) {
      const { data: linkedProfiles } = await adminClient
        .from('profiles')
        .select('employee_id')
        .in('employee_id', demoEmployeeIds)

      const linkedEmployeeIds = new Set(
        (linkedProfiles ?? []).map((p: { employee_id: string }) => p.employee_id).filter(Boolean)
      )

      safeToDeleteEmployeeIds = demoEmployeeIds.filter((id) => !linkedEmployeeIds.has(id))
    }

    // Delete in reverse dependency order
    const deleteOrder: Array<{ table: string; ids: string[] | null }> = [
      { table: 'role_skill_sets',          ids: byTable['role_skill_sets'] ?? null },
      { table: 'assessments',             ids: byTable['assessments'] ?? null },
      { table: 'activity_log',            ids: byTable['activity_log'] ?? null },
      { table: 'certificates',            ids: byTable['certificates'] ?? null },
      { table: 'skill_requirements',      ids: byTable['skill_requirements'] ?? null },
      { table: 'roles',                   ids: byTable['roles'] ?? null },
      { table: 'skills',                  ids: byTable['skills'] ?? null },
      { table: 'skill_sets',        ids: byTable['skill_sets'] ?? null },
      { table: 'employees',               ids: safeToDeleteEmployeeIds.length > 0 ? safeToDeleteEmployeeIds : null },
    ]

    for (const { table, ids } of deleteOrder) {
      if (!ids || ids.length === 0) {
        deleted[table] = 0
        continue
      }

      const { error, count } = await adminClient
        .from(table)
        .delete({ count: 'exact' })
        .in('id', ids)

      if (error) throw error
      deleted[table] = count ?? ids.length
    }

    // Clear demo_data_manifest for this org
    const { error: manifestDeleteError } = await adminClient
      .from('demo_data_manifest')
      .delete()
      .eq('org_id', orgId)

    if (manifestDeleteError) throw manifestDeleteError

    // Set organizations.has_demo_data = false
    const { error: flagError } = await adminClient
      .from('organizations')
      .update({ has_demo_data: false })
      .eq('id', orgId)

    if (flagError) throw flagError

    return new Response(
      JSON.stringify({ success: true, deleted }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (err) {
    console.error(err)
    return new Response(
      JSON.stringify({ error: 'An internal error occurred. Please try again.' }),
      { status: 500, headers: { ...getCorsHeaders(req), 'Content-Type': 'application/json' } }
    )
  }
})
