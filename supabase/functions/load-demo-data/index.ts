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

    // Check organizations.has_demo_data is false (prevent double-loading)
    const { data: org, error: orgError } = await adminClient
      .from('organizations')
      .select('has_demo_data')
      .eq('id', orgId)
      .single()

    if (orgError) throw orgError

    if (org?.has_demo_data) {
      return new Response(JSON.stringify({ error: 'Demo data already loaded for this organization' }), {
        status: 409,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // -------------------------------------------------------------------------
    // Generate all IDs upfront so they can be cross-referenced
    // -------------------------------------------------------------------------

    // Employee IDs
    const empAlice   = crypto.randomUUID()
    const empBob     = crypto.randomUUID()
    const empCarol   = crypto.randomUUID()
    const empJack    = crypto.randomUUID()
    const empDavid   = crypto.randomUUID()
    const empEve     = crypto.randomUUID()
    const empFrank   = crypto.randomUUID()
    const empKaren   = crypto.randomUUID()
    const empGrace   = crypto.randomUUID()
    const empHenry   = crypto.randomUUID()
    const empIris    = crypto.randomUUID()
    const empLeo     = crypto.randomUUID()

    // Skill category IDs
    const catFrontend  = crypto.randomUUID()
    const catBackend   = crypto.randomUUID()
    const catDevOps    = crypto.randomUUID()
    const catSoftSkills = crypto.randomUUID()
    const catData      = crypto.randomUUID()
    const catSecurity  = crypto.randomUUID()

    // Skill IDs — Frontend
    const skillReact      = crypto.randomUUID()
    const skillTypeScript = crypto.randomUUID()
    const skillVue        = crypto.randomUUID()
    const skillCssSass    = crypto.randomUUID()
    const skillUiUx       = crypto.randomUUID()

    // Skill IDs — Backend
    const skillNodeJs     = crypto.randomUUID()
    const skillPostgres   = crypto.randomUUID()
    const skillRestApi    = crypto.randomUUID()
    const skillGraphQL    = crypto.randomUUID()
    const skillSysDesign  = crypto.randomUUID()

    // Skill IDs — DevOps
    const skillDockerK8s  = crypto.randomUUID()
    const skillCiCd       = crypto.randomUUID()
    const skillAwsGcp     = crypto.randomUUID()
    const skillTerraform  = crypto.randomUUID()
    const skillMonitoring = crypto.randomUUID()

    // Skill IDs — Soft Skills
    const skillTechWriting  = crypto.randomUUID()
    const skillMentoring    = crypto.randomUUID()
    const skillProjPlanning = crypto.randomUUID()
    const skillCodeReview   = crypto.randomUUID()
    const skillAgile        = crypto.randomUUID()

    // Skill IDs — Data
    const skillSqlAnalytics = crypto.randomUUID()
    const skillDataModeling = crypto.randomUUID()
    const skillPythonPandas = crypto.randomUUID()
    const skillBiTools      = crypto.randomUUID()
    const skillEtl          = crypto.randomUUID()

    // Skill IDs — Security
    const skillOwasp        = crypto.randomUUID()
    const skillAuthIam      = crypto.randomUUID()
    const skillPenTest      = crypto.randomUUID()
    const skillCompliance   = crypto.randomUUID()
    const skillCrypto       = crypto.randomUUID()

    // Role IDs
    const roleSeniorFrontend = crypto.randomUUID()
    const roleBackendLead    = crypto.randomUUID()
    const roleDevOpsEngineer = crypto.randomUUID()
    const roleFullStack      = crypto.randomUUID()

    // Role skill set IDs
    const rssSF1 = crypto.randomUUID()
    const rssSF2 = crypto.randomUUID()
    const rssBL1 = crypto.randomUUID()
    const rssBL2 = crypto.randomUUID()
    const rssDO1 = crypto.randomUUID()
    const rssFS1 = crypto.randomUUID()
    const rssFS2 = crypto.randomUUID()

    // Assessment IDs
    const assessmentIds: string[] = []
    function aid() {
      const id = crypto.randomUUID()
      assessmentIds.push(id)
      return id
    }

    // -------------------------------------------------------------------------
    // Insert employees
    // -------------------------------------------------------------------------
    const employees = [
      // Frontend team
      { id: empAlice,  org_id: orgId, full_name: 'Alice Chen',    email: 'alice@demo.skiru.local',  role: 'Senior React Architect', team: 'Frontend', avatar_color: '#4361EE', hired_at: '2022-03-15' },
      { id: empBob,    org_id: orgId, full_name: 'Bob Martinez',  email: 'bob@demo.skiru.local',    role: 'React Developer',        team: 'Frontend', avatar_color: '#7C3AED', hired_at: '2023-01-10' },
      { id: empCarol,  org_id: orgId, full_name: 'Carol Wang',    email: 'carol@demo.skiru.local',  role: 'UI/UX Designer',         team: 'Frontend', avatar_color: '#DB2777', hired_at: '2022-08-22' },
      { id: empJack,   org_id: orgId, full_name: 'Jack Davis',    email: 'jack@demo.skiru.local',   role: 'Full Stack Developer',   team: 'Frontend', avatar_color: '#059669', hired_at: '2023-06-01' },
      // Backend team
      { id: empDavid,  org_id: orgId, full_name: 'David Kim',     email: 'david@demo.skiru.local',  role: 'Node.js Lead',           team: 'Backend',  avatar_color: '#D97706', hired_at: '2021-11-08' },
      { id: empEve,    org_id: orgId, full_name: 'Eve Johnson',   email: 'eve@demo.skiru.local',    role: 'Senior Backend Engineer',team: 'Backend',  avatar_color: '#DC2626', hired_at: '2022-05-17' },
      { id: empFrank,  org_id: orgId, full_name: 'Frank Liu',     email: 'frank@demo.skiru.local',  role: 'Database Architect',     team: 'Backend',  avatar_color: '#0891B2', hired_at: '2021-07-30' },
      { id: empKaren,  org_id: orgId, full_name: 'Karen White',   email: 'karen@demo.skiru.local',  role: 'Backend Developer',      team: 'Backend',  avatar_color: '#65A30D', hired_at: '2024-02-12' },
      // DevOps team
      { id: empGrace,  org_id: orgId, full_name: 'Grace Taylor',  email: 'grace@demo.skiru.local',  role: 'DevOps Lead',            team: 'DevOps',   avatar_color: '#9333EA', hired_at: '2021-04-19' },
      { id: empHenry,  org_id: orgId, full_name: 'Henry Brown',   email: 'henry@demo.skiru.local',  role: 'Cloud Engineer',         team: 'DevOps',   avatar_color: '#EA580C', hired_at: '2022-10-05' },
      { id: empIris,   org_id: orgId, full_name: 'Iris Scott',    email: 'iris@demo.skiru.local',   role: 'Junior DevOps Engineer', team: 'DevOps',   avatar_color: '#0284C7', hired_at: '2024-04-01' },
      { id: empLeo,    org_id: orgId, full_name: 'Leo Anderson',  email: 'leo@demo.skiru.local',    role: 'Platform Engineer',      team: 'DevOps',   avatar_color: '#B45309', hired_at: '2023-09-14' },
    ]

    const { error: empError } = await adminClient.from('employees').insert(employees)
    if (empError) throw empError

    // -------------------------------------------------------------------------
    // Insert skill categories
    // -------------------------------------------------------------------------
    const categories = [
      { id: catFrontend,   org_id: orgId, name: 'Frontend Development',     sort_order: 1 },
      { id: catBackend,    org_id: orgId, name: 'Backend Architecture',      sort_order: 2 },
      { id: catDevOps,     org_id: orgId, name: 'DevOps & Cloud',            sort_order: 3 },
      { id: catSoftSkills, org_id: orgId, name: 'Soft Skills & Leadership',  sort_order: 4 },
      { id: catData,       org_id: orgId, name: 'Data & Analytics',          sort_order: 5 },
      { id: catSecurity,   org_id: orgId, name: 'Security',                  sort_order: 6 },
    ]

    const { error: catError } = await adminClient.from('skill_sets').insert(categories)
    if (catError) throw catError

    // -------------------------------------------------------------------------
    // Insert skills
    // -------------------------------------------------------------------------
    const skills = [
      // Frontend
      { id: skillReact,      skill_set_id: catFrontend,   org_id: orgId, name: 'React',           sort_order: 1 },
      { id: skillTypeScript, skill_set_id: catFrontend,   org_id: orgId, name: 'TypeScript',      sort_order: 2 },
      { id: skillVue,        skill_set_id: catFrontend,   org_id: orgId, name: 'Vue 3',           sort_order: 3 },
      { id: skillCssSass,    skill_set_id: catFrontend,   org_id: orgId, name: 'CSS / Sass',      sort_order: 4 },
      { id: skillUiUx,       skill_set_id: catFrontend,   org_id: orgId, name: 'UI/UX Design',    sort_order: 5 },
      // Backend
      { id: skillNodeJs,     skill_set_id: catBackend,    org_id: orgId, name: 'Node.js',         sort_order: 1 },
      { id: skillPostgres,   skill_set_id: catBackend,    org_id: orgId, name: 'PostgreSQL',      sort_order: 2 },
      { id: skillRestApi,    skill_set_id: catBackend,    org_id: orgId, name: 'REST API Design', sort_order: 3 },
      { id: skillGraphQL,    skill_set_id: catBackend,    org_id: orgId, name: 'GraphQL',         sort_order: 4 },
      { id: skillSysDesign,  skill_set_id: catBackend,    org_id: orgId, name: 'System Design',   sort_order: 5 },
      // DevOps
      { id: skillDockerK8s,  skill_set_id: catDevOps,     org_id: orgId, name: 'Docker / K8s',    sort_order: 1 },
      { id: skillCiCd,       skill_set_id: catDevOps,     org_id: orgId, name: 'CI/CD Pipelines', sort_order: 2 },
      { id: skillAwsGcp,     skill_set_id: catDevOps,     org_id: orgId, name: 'AWS / GCP',       sort_order: 3 },
      { id: skillTerraform,  skill_set_id: catDevOps,     org_id: orgId, name: 'Terraform',       sort_order: 4 },
      { id: skillMonitoring, skill_set_id: catDevOps,     org_id: orgId, name: 'Monitoring',      sort_order: 5 },
      // Soft Skills
      { id: skillTechWriting,  skill_set_id: catSoftSkills, org_id: orgId, name: 'Technical Writing', sort_order: 1 },
      { id: skillMentoring,    skill_set_id: catSoftSkills, org_id: orgId, name: 'Mentoring',          sort_order: 2 },
      { id: skillProjPlanning, skill_set_id: catSoftSkills, org_id: orgId, name: 'Project Planning',   sort_order: 3 },
      { id: skillCodeReview,   skill_set_id: catSoftSkills, org_id: orgId, name: 'Code Review',        sort_order: 4 },
      { id: skillAgile,        skill_set_id: catSoftSkills, org_id: orgId, name: 'Agile / Scrum',      sort_order: 5 },
      // Data
      { id: skillSqlAnalytics, skill_set_id: catData, org_id: orgId, name: 'SQL Analytics',  sort_order: 1 },
      { id: skillDataModeling, skill_set_id: catData, org_id: orgId, name: 'Data Modeling',  sort_order: 2 },
      { id: skillPythonPandas, skill_set_id: catData, org_id: orgId, name: 'Python / Pandas',sort_order: 3 },
      { id: skillBiTools,      skill_set_id: catData, org_id: orgId, name: 'BI Tools',       sort_order: 4 },
      { id: skillEtl,          skill_set_id: catData, org_id: orgId, name: 'ETL Pipelines',  sort_order: 5 },
      // Security
      { id: skillOwasp,      skill_set_id: catSecurity, org_id: orgId, name: 'OWASP / SecOps',       sort_order: 1 },
      { id: skillAuthIam,    skill_set_id: catSecurity, org_id: orgId, name: 'Auth & IAM',            sort_order: 2 },
      { id: skillPenTest,    skill_set_id: catSecurity, org_id: orgId, name: 'Penetration Testing',   sort_order: 3 },
      { id: skillCompliance, skill_set_id: catSecurity, org_id: orgId, name: 'Compliance',            sort_order: 4 },
      { id: skillCrypto,     skill_set_id: catSecurity, org_id: orgId, name: 'Cryptography',          sort_order: 5 },
    ]

    const { error: skillsError } = await adminClient.from('skills').insert(skills)
    if (skillsError) throw skillsError

    // -------------------------------------------------------------------------
    // Insert roles
    // -------------------------------------------------------------------------
    const roles = [
      { id: roleSeniorFrontend, org_id: orgId, name: 'Senior Frontend Engineer', description: 'Leads frontend architecture and mentors junior developers' },
      { id: roleBackendLead,    org_id: orgId, name: 'Backend Lead',             description: 'Owns backend services, API design, and database architecture' },
      { id: roleDevOpsEngineer, org_id: orgId, name: 'DevOps Engineer',          description: 'Manages infrastructure, CI/CD, and cloud operations' },
      { id: roleFullStack,      org_id: orgId, name: 'Full Stack Developer',     description: 'Works across the full stack from UI to database' },
    ]

    const { error: rolesError } = await adminClient.from('roles').insert(roles)
    if (rolesError) throw rolesError

    // -------------------------------------------------------------------------
    // Insert role skill sets (roles reference skill sets, not individual skills)
    // -------------------------------------------------------------------------
    const roleSkillSets = [
      // Senior Frontend Engineer → Frontend (critical), Soft Skills (medium)
      { id: rssSF1, role_id: roleSeniorFrontend, skill_set_id: catFrontend,   priority: 'critical' },
      { id: rssSF2, role_id: roleSeniorFrontend, skill_set_id: catSoftSkills, priority: 'medium'   },
      // Backend Lead → Backend (critical), Soft Skills (medium)
      { id: rssBL1, role_id: roleBackendLead, skill_set_id: catBackend,    priority: 'critical' },
      { id: rssBL2, role_id: roleBackendLead, skill_set_id: catSoftSkills, priority: 'medium'   },
      // DevOps Engineer → DevOps (critical)
      { id: rssDO1, role_id: roleDevOpsEngineer, skill_set_id: catDevOps, priority: 'critical' },
      // Full Stack Developer → Frontend (critical), Backend (critical)
      { id: rssFS1, role_id: roleFullStack, skill_set_id: catFrontend, priority: 'critical' },
      { id: rssFS2, role_id: roleFullStack, skill_set_id: catBackend,  priority: 'critical' },
    ]

    const { error: rssError } = await adminClient.from('role_skill_sets').insert(roleSkillSets)
    if (rssError) throw rssError

    // -------------------------------------------------------------------------
    // Insert skill requirements (org-level gap definitions)
    // -------------------------------------------------------------------------
    const sr1 = crypto.randomUUID()
    const sr2 = crypto.randomUUID()
    const sr3 = crypto.randomUUID()
    const sr4 = crypto.randomUUID()
    const sr5 = crypto.randomUUID()
    const sr6 = crypto.randomUUID()
    const sr7 = crypto.randomUUID()
    const sr8 = crypto.randomUUID()

    const skillRequirements = [
      { id: sr1, org_id: orgId, skill_id: skillReact,      team: 'Frontend', required_count: 3, min_level: 3, priority: 'critical' },
      { id: sr2, org_id: orgId, skill_id: skillTypeScript,  team: 'Frontend', required_count: 4, min_level: 3, priority: 'high'     },
      { id: sr3, org_id: orgId, skill_id: skillNodeJs,      team: 'Backend',  required_count: 3, min_level: 3, priority: 'critical' },
      { id: sr4, org_id: orgId, skill_id: skillPostgres,    team: 'Backend',  required_count: 3, min_level: 3, priority: 'high'     },
      { id: sr5, org_id: orgId, skill_id: skillDockerK8s,   team: 'DevOps',   required_count: 4, min_level: 3, priority: 'critical' },
      { id: sr6, org_id: orgId, skill_id: skillAwsGcp,      team: 'DevOps',   required_count: 3, min_level: 3, priority: 'high'     },
      { id: sr7, org_id: orgId, skill_id: skillSysDesign,   team: null,        required_count: 2, min_level: 4, priority: 'medium'   },
      { id: sr8, org_id: orgId, skill_id: skillOwasp,       team: null,        required_count: 2, min_level: 2, priority: 'high'     },
    ]

    const { error: srError } = await adminClient.from('skill_requirements').insert(skillRequirements)
    if (srError) throw srError

    // -------------------------------------------------------------------------
    // Insert assessments — realistic levels (strong in own domain)
    // -------------------------------------------------------------------------
    const assessments = [
      // Alice Chen — Senior React Architect (Frontend strong)
      { id: aid(), employee_id: empAlice, skill_id: skillReact,       level: 4, assessment_type: 'self' },
      { id: aid(), employee_id: empAlice, skill_id: skillTypeScript,  level: 4, assessment_type: 'self' },
      { id: aid(), employee_id: empAlice, skill_id: skillCssSass,     level: 3, assessment_type: 'self' },
      { id: aid(), employee_id: empAlice, skill_id: skillUiUx,        level: 3, assessment_type: 'self' },
      { id: aid(), employee_id: empAlice, skill_id: skillCodeReview,  level: 4, assessment_type: 'self' },
      { id: aid(), employee_id: empAlice, skill_id: skillMentoring,   level: 3, assessment_type: 'self' },
      { id: aid(), employee_id: empAlice, skill_id: skillAgile,       level: 3, assessment_type: 'self' },

      // Bob Martinez — React Developer
      { id: aid(), employee_id: empBob, skill_id: skillReact,      level: 3, assessment_type: 'self' },
      { id: aid(), employee_id: empBob, skill_id: skillTypeScript, level: 3, assessment_type: 'self' },
      { id: aid(), employee_id: empBob, skill_id: skillCssSass,    level: 2, assessment_type: 'self' },
      { id: aid(), employee_id: empBob, skill_id: skillVue,        level: 2, assessment_type: 'self' },
      { id: aid(), employee_id: empBob, skill_id: skillCodeReview, level: 2, assessment_type: 'self' },
      { id: aid(), employee_id: empBob, skill_id: skillAgile,      level: 2, assessment_type: 'self' },

      // Carol Wang — UI/UX Designer
      { id: aid(), employee_id: empCarol, skill_id: skillUiUx,       level: 4, assessment_type: 'self' },
      { id: aid(), employee_id: empCarol, skill_id: skillCssSass,    level: 4, assessment_type: 'self' },
      { id: aid(), employee_id: empCarol, skill_id: skillReact,      level: 2, assessment_type: 'self' },
      { id: aid(), employee_id: empCarol, skill_id: skillTypeScript, level: 1, assessment_type: 'self' },
      { id: aid(), employee_id: empCarol, skill_id: skillAgile,      level: 2, assessment_type: 'self' },

      // Jack Davis — Full Stack Developer
      { id: aid(), employee_id: empJack, skill_id: skillReact,     level: 3, assessment_type: 'self' },
      { id: aid(), employee_id: empJack, skill_id: skillNodeJs,    level: 3, assessment_type: 'self' },
      { id: aid(), employee_id: empJack, skill_id: skillPostgres,  level: 2, assessment_type: 'self' },
      { id: aid(), employee_id: empJack, skill_id: skillRestApi,   level: 3, assessment_type: 'self' },
      { id: aid(), employee_id: empJack, skill_id: skillTypeScript,level: 3, assessment_type: 'self' },
      { id: aid(), employee_id: empJack, skill_id: skillAgile,     level: 2, assessment_type: 'self' },

      // David Kim — Node.js Lead (Backend strong)
      { id: aid(), employee_id: empDavid, skill_id: skillNodeJs,    level: 4, assessment_type: 'self' },
      { id: aid(), employee_id: empDavid, skill_id: skillPostgres,  level: 4, assessment_type: 'self' },
      { id: aid(), employee_id: empDavid, skill_id: skillRestApi,   level: 4, assessment_type: 'self' },
      { id: aid(), employee_id: empDavid, skill_id: skillSysDesign, level: 4, assessment_type: 'self' },
      { id: aid(), employee_id: empDavid, skill_id: skillGraphQL,   level: 3, assessment_type: 'self' },
      { id: aid(), employee_id: empDavid, skill_id: skillMentoring, level: 3, assessment_type: 'self' },
      { id: aid(), employee_id: empDavid, skill_id: skillAgile,     level: 3, assessment_type: 'self' },

      // Eve Johnson — Senior Backend Engineer
      { id: aid(), employee_id: empEve, skill_id: skillNodeJs,    level: 4, assessment_type: 'self' },
      { id: aid(), employee_id: empEve, skill_id: skillRestApi,   level: 3, assessment_type: 'self' },
      { id: aid(), employee_id: empEve, skill_id: skillGraphQL,   level: 3, assessment_type: 'self' },
      { id: aid(), employee_id: empEve, skill_id: skillPostgres,  level: 3, assessment_type: 'self' },
      { id: aid(), employee_id: empEve, skill_id: skillAuthIam,   level: 2, assessment_type: 'self' },
      { id: aid(), employee_id: empEve, skill_id: skillCodeReview,level: 3, assessment_type: 'self' },

      // Frank Liu — Database Architect
      { id: aid(), employee_id: empFrank, skill_id: skillPostgres,      level: 4, assessment_type: 'self' },
      { id: aid(), employee_id: empFrank, skill_id: skillSysDesign,     level: 4, assessment_type: 'self' },
      { id: aid(), employee_id: empFrank, skill_id: skillDataModeling,  level: 4, assessment_type: 'self' },
      { id: aid(), employee_id: empFrank, skill_id: skillSqlAnalytics,  level: 4, assessment_type: 'self' },
      { id: aid(), employee_id: empFrank, skill_id: skillNodeJs,        level: 2, assessment_type: 'self' },
      { id: aid(), employee_id: empFrank, skill_id: skillEtl,           level: 3, assessment_type: 'self' },

      // Karen White — Backend Developer
      { id: aid(), employee_id: empKaren, skill_id: skillNodeJs,   level: 2, assessment_type: 'self' },
      { id: aid(), employee_id: empKaren, skill_id: skillPostgres, level: 2, assessment_type: 'self' },
      { id: aid(), employee_id: empKaren, skill_id: skillRestApi,  level: 2, assessment_type: 'self' },
      { id: aid(), employee_id: empKaren, skill_id: skillAgile,    level: 2, assessment_type: 'self' },

      // Grace Taylor — DevOps Lead (DevOps strong)
      { id: aid(), employee_id: empGrace, skill_id: skillDockerK8s,  level: 4, assessment_type: 'self' },
      { id: aid(), employee_id: empGrace, skill_id: skillCiCd,       level: 4, assessment_type: 'self' },
      { id: aid(), employee_id: empGrace, skill_id: skillAwsGcp,     level: 4, assessment_type: 'self' },
      { id: aid(), employee_id: empGrace, skill_id: skillTerraform,  level: 4, assessment_type: 'self' },
      { id: aid(), employee_id: empGrace, skill_id: skillMonitoring, level: 4, assessment_type: 'self' },
      { id: aid(), employee_id: empGrace, skill_id: skillMentoring,  level: 3, assessment_type: 'self' },
      { id: aid(), employee_id: empGrace, skill_id: skillAgile,      level: 3, assessment_type: 'self' },

      // Henry Brown — Cloud Engineer
      { id: aid(), employee_id: empHenry, skill_id: skillAwsGcp,     level: 4, assessment_type: 'self' },
      { id: aid(), employee_id: empHenry, skill_id: skillDockerK8s,  level: 3, assessment_type: 'self' },
      { id: aid(), employee_id: empHenry, skill_id: skillTerraform,  level: 3, assessment_type: 'self' },
      { id: aid(), employee_id: empHenry, skill_id: skillMonitoring, level: 3, assessment_type: 'self' },
      { id: aid(), employee_id: empHenry, skill_id: skillCiCd,       level: 2, assessment_type: 'self' },

      // Iris Scott — Junior DevOps Engineer
      { id: aid(), employee_id: empIris, skill_id: skillDockerK8s,  level: 2, assessment_type: 'self' },
      { id: aid(), employee_id: empIris, skill_id: skillCiCd,       level: 1, assessment_type: 'self' },
      { id: aid(), employee_id: empIris, skill_id: skillAwsGcp,     level: 1, assessment_type: 'self' },
      { id: aid(), employee_id: empIris, skill_id: skillMonitoring, level: 2, assessment_type: 'self' },

      // Leo Anderson — Platform Engineer
      { id: aid(), employee_id: empLeo, skill_id: skillDockerK8s,  level: 3, assessment_type: 'self' },
      { id: aid(), employee_id: empLeo, skill_id: skillTerraform,  level: 3, assessment_type: 'self' },
      { id: aid(), employee_id: empLeo, skill_id: skillAwsGcp,     level: 3, assessment_type: 'self' },
      { id: aid(), employee_id: empLeo, skill_id: skillCiCd,       level: 3, assessment_type: 'self' },
      { id: aid(), employee_id: empLeo, skill_id: skillMonitoring, level: 2, assessment_type: 'self' },
    ]

    const { error: assessmentsError } = await adminClient.from('assessments').insert(assessments)
    if (assessmentsError) throw assessmentsError

    // -------------------------------------------------------------------------
    // Assign roles to employees
    // -------------------------------------------------------------------------
    const roleAssignments = [
      { id: empAlice, role_id: roleSeniorFrontend },
      { id: empBob,   role_id: roleSeniorFrontend },
      { id: empJack,  role_id: roleFullStack },
      { id: empDavid, role_id: roleBackendLead },
      { id: empEve,   role_id: roleBackendLead },
      { id: empGrace, role_id: roleDevOpsEngineer },
      { id: empHenry, role_id: roleDevOpsEngineer },
      { id: empLeo,   role_id: roleDevOpsEngineer },
    ]

    for (const ra of roleAssignments) {
      const { error: raError } = await adminClient.from('employees').update({ role_id: ra.role_id }).eq('id', ra.id)
      if (raError) throw raError
    }

    // -------------------------------------------------------------------------
    // Insert activity log entries — realistic timeline over past 30 days
    // -------------------------------------------------------------------------
    const activityLogIds: string[] = []
    function alid() {
      const id = crypto.randomUUID()
      activityLogIds.push(id)
      return id
    }

    function daysAgo(days: number) {
      const d = new Date()
      d.setDate(d.getDate() - days)
      return d.toISOString()
    }

    const activityLog = [
      // Alice — recent growth
      { id: alid(), org_id: orgId, employee_id: empAlice, action: 'level_up',      skill_id: skillTypeScript, old_level: 3, new_level: 4, metadata: null, created_at: daysAgo(2) },
      { id: alid(), org_id: orgId, employee_id: empAlice, action: 'assessment',    skill_id: skillCodeReview, old_level: 3, new_level: 4, metadata: null, created_at: daysAgo(5) },
      { id: alid(), org_id: orgId, employee_id: empAlice, action: 'certification', skill_id: skillReact,      old_level: null, new_level: 4, metadata: null, created_at: daysAgo(10) },
      { id: alid(), org_id: orgId, employee_id: empAlice, action: 'level_up',      skill_id: skillMentoring,  old_level: 2, new_level: 3, metadata: null, created_at: daysAgo(18) },

      // Bob — steady progress
      { id: alid(), org_id: orgId, employee_id: empBob, action: 'level_up',   skill_id: skillReact,      old_level: 2, new_level: 3, metadata: null, created_at: daysAgo(3) },
      { id: alid(), org_id: orgId, employee_id: empBob, action: 'level_up',   skill_id: skillTypeScript, old_level: 2, new_level: 3, metadata: null, created_at: daysAgo(8) },
      { id: alid(), org_id: orgId, employee_id: empBob, action: 'new_skill',  skill_id: skillVue,        old_level: null, new_level: 2, metadata: null, created_at: daysAgo(15) },
      { id: alid(), org_id: orgId, employee_id: empBob, action: 'assessment', skill_id: skillCssSass,    old_level: 1, new_level: 2, metadata: null, created_at: daysAgo(20) },

      // Carol — design focus
      { id: alid(), org_id: orgId, employee_id: empCarol, action: 'level_up',      skill_id: skillCssSass,    old_level: 3, new_level: 4, metadata: null, created_at: daysAgo(1) },
      { id: alid(), org_id: orgId, employee_id: empCarol, action: 'certification', skill_id: skillUiUx,       old_level: null, new_level: 4, metadata: null, created_at: daysAgo(7) },
      { id: alid(), org_id: orgId, employee_id: empCarol, action: 'new_skill',     skill_id: skillReact,      old_level: null, new_level: 2, metadata: null, created_at: daysAgo(25) },

      // Jack — full stack growth
      { id: alid(), org_id: orgId, employee_id: empJack, action: 'level_up',  skill_id: skillNodeJs,    old_level: 2, new_level: 3, metadata: null, created_at: daysAgo(4) },
      { id: alid(), org_id: orgId, employee_id: empJack, action: 'level_up',  skill_id: skillPostgres,  old_level: 1, new_level: 2, metadata: null, created_at: daysAgo(12) },
      { id: alid(), org_id: orgId, employee_id: empJack, action: 'new_skill', skill_id: skillRestApi,   old_level: null, new_level: 3, metadata: null, created_at: daysAgo(22) },

      // David — backend mastery
      { id: alid(), org_id: orgId, employee_id: empDavid, action: 'level_up',      skill_id: skillSysDesign,  old_level: 3, new_level: 4, metadata: null, created_at: daysAgo(6) },
      { id: alid(), org_id: orgId, employee_id: empDavid, action: 'certification', skill_id: skillNodeJs,     old_level: null, new_level: 4, metadata: null, created_at: daysAgo(14) },
      { id: alid(), org_id: orgId, employee_id: empDavid, action: 'assessment',    skill_id: skillGraphQL,    old_level: 2, new_level: 3, metadata: null, created_at: daysAgo(21) },

      // Eve — backend growth
      { id: alid(), org_id: orgId, employee_id: empEve, action: 'level_up',  skill_id: skillGraphQL,   old_level: 2, new_level: 3, metadata: null, created_at: daysAgo(3) },
      { id: alid(), org_id: orgId, employee_id: empEve, action: 'level_up',  skill_id: skillPostgres,  old_level: 2, new_level: 3, metadata: null, created_at: daysAgo(9) },
      { id: alid(), org_id: orgId, employee_id: empEve, action: 'new_skill', skill_id: skillAuthIam,   old_level: null, new_level: 2, metadata: null, created_at: daysAgo(16) },

      // Grace — DevOps expertise
      { id: alid(), org_id: orgId, employee_id: empGrace, action: 'level_up',      skill_id: skillTerraform,  old_level: 3, new_level: 4, metadata: null, created_at: daysAgo(5) },
      { id: alid(), org_id: orgId, employee_id: empGrace, action: 'certification', skill_id: skillAwsGcp,     old_level: null, new_level: 4, metadata: null, created_at: daysAgo(11) },
      { id: alid(), org_id: orgId, employee_id: empGrace, action: 'level_up',      skill_id: skillMonitoring, old_level: 3, new_level: 4, metadata: null, created_at: daysAgo(19) },

      // Henry — cloud growth
      { id: alid(), org_id: orgId, employee_id: empHenry, action: 'level_up',  skill_id: skillDockerK8s,  old_level: 2, new_level: 3, metadata: null, created_at: daysAgo(2) },
      { id: alid(), org_id: orgId, employee_id: empHenry, action: 'level_up',  skill_id: skillTerraform,  old_level: 2, new_level: 3, metadata: null, created_at: daysAgo(13) },
      { id: alid(), org_id: orgId, employee_id: empHenry, action: 'new_skill', skill_id: skillMonitoring, old_level: null, new_level: 3, metadata: null, created_at: daysAgo(24) },

      // Iris — junior learning
      { id: alid(), org_id: orgId, employee_id: empIris, action: 'new_skill',  skill_id: skillDockerK8s,  old_level: null, new_level: 2, metadata: null, created_at: daysAgo(1) },
      { id: alid(), org_id: orgId, employee_id: empIris, action: 'new_skill',  skill_id: skillCiCd,       old_level: null, new_level: 1, metadata: null, created_at: daysAgo(7) },
      { id: alid(), org_id: orgId, employee_id: empIris, action: 'new_skill',  skill_id: skillAwsGcp,     old_level: null, new_level: 1, metadata: null, created_at: daysAgo(14) },
      { id: alid(), org_id: orgId, employee_id: empIris, action: 'assessment', skill_id: skillMonitoring, old_level: 1, new_level: 2, metadata: null, created_at: daysAgo(20) },

      // Leo — platform engineer progress
      { id: alid(), org_id: orgId, employee_id: empLeo, action: 'level_up',  skill_id: skillCiCd,       old_level: 2, new_level: 3, metadata: null, created_at: daysAgo(4) },
      { id: alid(), org_id: orgId, employee_id: empLeo, action: 'level_up',  skill_id: skillTerraform,  old_level: 2, new_level: 3, metadata: null, created_at: daysAgo(10) },
      { id: alid(), org_id: orgId, employee_id: empLeo, action: 'new_skill', skill_id: skillMonitoring, old_level: null, new_level: 2, metadata: null, created_at: daysAgo(17) },

      // Frank — data expertise
      { id: alid(), org_id: orgId, employee_id: empFrank, action: 'level_up',      skill_id: skillDataModeling, old_level: 3, new_level: 4, metadata: null, created_at: daysAgo(6) },
      { id: alid(), org_id: orgId, employee_id: empFrank, action: 'certification', skill_id: skillPostgres,     old_level: null, new_level: 4, metadata: null, created_at: daysAgo(15) },
      { id: alid(), org_id: orgId, employee_id: empFrank, action: 'level_up',      skill_id: skillEtl,          old_level: 2, new_level: 3, metadata: null, created_at: daysAgo(23) },

      // Karen — junior backend
      { id: alid(), org_id: orgId, employee_id: empKaren, action: 'new_skill',  skill_id: skillNodeJs,   old_level: null, new_level: 2, metadata: null, created_at: daysAgo(3) },
      { id: alid(), org_id: orgId, employee_id: empKaren, action: 'new_skill',  skill_id: skillPostgres, old_level: null, new_level: 2, metadata: null, created_at: daysAgo(8) },
      { id: alid(), org_id: orgId, employee_id: empKaren, action: 'assessment', skill_id: skillRestApi,  old_level: 1, new_level: 2, metadata: null, created_at: daysAgo(16) },
    ]

    const { error: activityError } = await adminClient.from('activity_log').insert(activityLog)
    if (activityError) throw activityError

    // -------------------------------------------------------------------------
    // Build manifest — record every inserted ID
    // -------------------------------------------------------------------------
    const manifestRows: { org_id: string; table_name: string; record_id: string }[] = []

    // Employees
    for (const e of employees) {
      manifestRows.push({ org_id: orgId, table_name: 'employees', record_id: e.id })
    }
    // Categories
    for (const c of categories) {
      manifestRows.push({ org_id: orgId, table_name: 'skill_sets', record_id: c.id })
    }
    // Skills
    for (const s of skills) {
      manifestRows.push({ org_id: orgId, table_name: 'skills', record_id: s.id })
    }
    // Roles
    for (const r of roles) {
      manifestRows.push({ org_id: orgId, table_name: 'roles', record_id: r.id })
    }
    // Role skill sets
    for (const rss of roleSkillSets) {
      manifestRows.push({ org_id: orgId, table_name: 'role_skill_sets', record_id: rss.id })
    }
    // Skill requirements
    for (const sr of skillRequirements) {
      manifestRows.push({ org_id: orgId, table_name: 'skill_requirements', record_id: sr.id })
    }
    // Assessments
    for (const id of assessmentIds) {
      manifestRows.push({ org_id: orgId, table_name: 'assessments', record_id: id })
    }
    // Activity log
    for (const id of activityLogIds) {
      manifestRows.push({ org_id: orgId, table_name: 'activity_log', record_id: id })
    }

    const { error: manifestError } = await adminClient.from('demo_data_manifest').insert(manifestRows)
    if (manifestError) throw manifestError

    // -------------------------------------------------------------------------
    // Set organizations.has_demo_data = true
    // -------------------------------------------------------------------------
    const { error: flagError } = await adminClient
      .from('organizations')
      .update({ has_demo_data: true })
      .eq('id', orgId)

    if (flagError) throw flagError

    return new Response(
      JSON.stringify({
        success: true,
        summary: {
          employees: employees.length,
          skill_sets: categories.length,
          skills: skills.length,
          roles: roles.length,
          role_skill_sets: roleSkillSets.length,
          skill_requirements: skillRequirements.length,
          assessments: assessments.length,
          activity_log: activityLog.length,
          manifest_rows: manifestRows.length,
        },
      }),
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
