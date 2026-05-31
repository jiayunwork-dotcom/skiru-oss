-- =============================================================================
-- WARNING: LOCAL DEVELOPMENT SEED DATA ONLY
-- This file creates test users with KNOWN credentials (admin@novalutions.de / password).
-- NEVER run this against a production database.
-- =============================================================================

-- Seed: Novalutions Demo
-- Run after migrations with: supabase db reset

-- ============================================================
-- Clean slate: remove any existing demo org data to avoid duplicates
-- ============================================================
DELETE FROM org_memberships WHERE org_id = '00000000-0000-0000-0000-000000000001';
DELETE FROM profiles WHERE org_id = '00000000-0000-0000-0000-000000000001';
DELETE FROM organizations WHERE id = '00000000-0000-0000-0000-000000000001';
DELETE FROM auth.users WHERE email = 'admin@novalutions.de';

-- Local dev auth user: admin@novalutions.de / password (local dev only!)
INSERT INTO auth.users (
  id, instance_id, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  aud, role,
  confirmation_token, recovery_token, email_change_token_new, email_change
) VALUES (
  '00000000-0000-0000-0000-000000000099',
  '00000000-0000-0000-0000-000000000000',
  'admin@novalutions.de',
  '$2a$06$FGaehYFllg.a9UgslIYQoO72PqnZ8qv5j3tgpnzqCh.2h9VRZdeLK',
  now(),
  '{"provider":"email","providers":["email"]}',
  '{}',
  now(), now(),
  'authenticated', 'authenticated',
  '', '', '', ''
);

-- Organization
INSERT INTO organizations (id, name, slug) VALUES
  ('00000000-0000-0000-0000-000000000001', 'Novalutions Demo', 'novalutions-demo');

-- ============================================================
-- Teams (3)
-- ============================================================
INSERT INTO teams (id, org_id, name) VALUES
  ('d1000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Development'),
  ('d1000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', 'Design & Content'),
  ('d1000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000001', 'Management');

-- ============================================================
-- Employees (15 total across 3 teams)
-- ============================================================
INSERT INTO employees (id, org_id, email, full_name, role, level, team, team_id, avatar_color, hired_at) VALUES
  -- Development (7)
  ('e1000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'admin@novalutions.de',   'Alice Chen',       'Technical Lead',        'expert',        'Development',      'd1000000-0000-0000-0000-000000000001', '#4361EE', '2020-03-15'),
  ('e1000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', 'bob@novalutions.de',     'Bob Martinez',     'Senior Frontend Dev',   'intermediate',  'Development',      'd1000000-0000-0000-0000-000000000001', '#7C3AED', '2021-06-10'),
  ('e1000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000001', 'carol@novalutions.de',   'Carol Wang',       'Frontend Developer',    'junior',        'Development',      'd1000000-0000-0000-0000-000000000001', '#DB2777', '2023-01-16'),
  ('e1000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000001', 'david@novalutions.de',   'David Kim',        'Senior Backend Dev',    'intermediate',  'Development',      'd1000000-0000-0000-0000-000000000001', '#059669', '2021-11-20'),
  ('e1000000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000001', 'eve@novalutions.de',     'Eve Johnson',      'Backend Developer',     'junior',        'Development',      'd1000000-0000-0000-0000-000000000001', '#D97706', '2023-03-06'),
  ('e1000000-0000-0000-0000-000000000006', '00000000-0000-0000-0000-000000000001', 'frank@novalutions.de',   'Frank Liu',        'DevOps Engineer',       'expert',        'Development',      'd1000000-0000-0000-0000-000000000001', '#DC2626', '2020-09-14'),
  ('e1000000-0000-0000-0000-000000000007', '00000000-0000-0000-0000-000000000001', 'grace@novalutions.de',   'Grace Taylor',     'QA Engineer',           'junior',        'Development',      'd1000000-0000-0000-0000-000000000001', '#0891B2', '2023-07-03'),
  -- Design & Content (5)
  ('e1000000-0000-0000-0000-000000000008', '00000000-0000-0000-0000-000000000001', 'henry@novalutions.de',   'Henry Brown',      'Lead Designer',         'expert',        'Design & Content', 'd1000000-0000-0000-0000-000000000002', '#65A30D', '2019-11-04'),
  ('e1000000-0000-0000-0000-000000000009', '00000000-0000-0000-0000-000000000001', 'iris@novalutions.de',    'Iris Scott',       'UX/UI Designer',        'intermediate',  'Design & Content', 'd1000000-0000-0000-0000-000000000002', '#9333EA', '2021-08-23'),
  ('e1000000-0000-0000-0000-000000000010', '00000000-0000-0000-0000-000000000001', 'jack@novalutions.de',    'Jack Davis',       'Junior Designer',       'junior',        'Design & Content', 'd1000000-0000-0000-0000-000000000002', '#EA580C', '2023-05-15'),
  ('e1000000-0000-0000-0000-000000000011', '00000000-0000-0000-0000-000000000001', 'karen@novalutions.de',   'Karen White',      'Content Strategist',    'intermediate',  'Design & Content', 'd1000000-0000-0000-0000-000000000002', '#0284C7', '2022-02-07'),
  ('e1000000-0000-0000-0000-000000000012', '00000000-0000-0000-0000-000000000001', 'leo@novalutions.de',     'Leo Anderson',     'SEO Specialist',        'intermediate',  'Design & Content', 'd1000000-0000-0000-0000-000000000002', '#B45309', '2022-06-20'),
  -- Management (3)
  ('e1000000-0000-0000-0000-000000000013', '00000000-0000-0000-0000-000000000001', 'maya@novalutions.de',    'Maya Patel',       'Head of Projects',      'manager',       'Management',       'd1000000-0000-0000-0000-000000000003', '#BE185D', '2018-05-01'),
  ('e1000000-0000-0000-0000-000000000014', '00000000-0000-0000-0000-000000000001', 'noah@novalutions.de',    'Noah Fischer',     'Project Manager',       'intermediate',  'Management',       'd1000000-0000-0000-0000-000000000003', '#0F766E', '2021-03-22'),
  ('e1000000-0000-0000-0000-000000000015', '00000000-0000-0000-0000-000000000001', 'olivia@novalutions.de',  'Olivia Müller',    'Junior PM',             'junior',        'Management',       'd1000000-0000-0000-0000-000000000003', '#7E22CE', '2023-09-11');

-- ============================================================
-- Manager relationships
-- ============================================================
-- Alice (Technical Lead) manages Development team
UPDATE employees SET is_manager = true WHERE id = 'e1000000-0000-0000-0000-000000000001';
UPDATE employees SET manager_id = 'e1000000-0000-0000-0000-000000000001' WHERE id IN (
  'e1000000-0000-0000-0000-000000000002',  -- Bob
  'e1000000-0000-0000-0000-000000000003',  -- Carol
  'e1000000-0000-0000-0000-000000000004',  -- David
  'e1000000-0000-0000-0000-000000000005',  -- Eve
  'e1000000-0000-0000-0000-000000000006',  -- Frank
  'e1000000-0000-0000-0000-000000000007'   -- Grace
);
-- Henry (Lead Designer) manages Design & Content team
UPDATE employees SET is_manager = true WHERE id = 'e1000000-0000-0000-0000-000000000008';
UPDATE employees SET manager_id = 'e1000000-0000-0000-0000-000000000008' WHERE id IN (
  'e1000000-0000-0000-0000-000000000009',  -- Iris
  'e1000000-0000-0000-0000-000000000010',  -- Jack
  'e1000000-0000-0000-0000-000000000011',  -- Karen
  'e1000000-0000-0000-0000-000000000012'   -- Leo
);
-- Maya (Head of Projects) manages Management team
UPDATE employees SET is_manager = true WHERE id = 'e1000000-0000-0000-0000-000000000013';
UPDATE employees SET manager_id = 'e1000000-0000-0000-0000-000000000013' WHERE id IN (
  'e1000000-0000-0000-0000-000000000014',  -- Noah
  'e1000000-0000-0000-0000-000000000015'   -- Olivia
);

-- ============================================================
-- Skill Categories (8) — matching create_organization in 20260403200000_default_roles_skills.sql
-- ============================================================
INSERT INTO skill_sets (id, org_id, name, sort_order) VALUES
  ('c1000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'General & Soft Skills',    1),
  ('c1000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', 'Frontend Development',     2),
  ('c1000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000001', 'Backend Development',      3),
  ('c1000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000001', 'Design & UX',              4),
  ('c1000000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000001', 'DevOps & Infrastructure',  5),
  ('c1000000-0000-0000-0000-000000000006', '00000000-0000-0000-0000-000000000001', 'Data & Analytics',         6),
  ('c1000000-0000-0000-0000-000000000007', '00000000-0000-0000-0000-000000000001', 'Project Management',       7),
  ('c1000000-0000-0000-0000-000000000008', '00000000-0000-0000-0000-000000000001', 'Marketing & Content',      8);

-- ============================================================
-- Skills (49) — IDs a1...0001 through a1...0049
-- ============================================================
INSERT INTO skills (id, skill_set_id, org_id, name, sort_order, skill_type, description) VALUES
  -- General & Soft Skills (0001–0010)
  ('a1000000-0000-0000-0000-000000000001', 'c1000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'English',                1, 'general',      'Professional written and spoken English for client communication and documentation.'),
  ('a1000000-0000-0000-0000-000000000002', 'c1000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'German',                 2, 'general',      'Professional written and spoken German for local client engagements and contracts.'),
  ('a1000000-0000-0000-0000-000000000003', 'c1000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Analytical Thinking',    3, 'general',      'Breaking down complex problems into structured, actionable components.'),
  ('a1000000-0000-0000-0000-000000000004', 'c1000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Communication',          4, 'general',      'Clearly conveying ideas across written, verbal, and visual channels.'),
  ('a1000000-0000-0000-0000-000000000005', 'c1000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Problem Solving',        5, 'general',      'Identifying root causes and delivering pragmatic, lasting solutions.'),
  ('a1000000-0000-0000-0000-000000000006', 'c1000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Time Management',        6, 'general',      'Prioritising tasks, managing deadlines, and delivering on time across concurrent projects.'),
  ('a1000000-0000-0000-0000-000000000007', 'c1000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Teamwork',               7, 'general',      'Collaborating effectively within cross-functional teams to achieve shared goals.'),
  ('a1000000-0000-0000-0000-000000000008', 'c1000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Presentation Skills',    8, 'general',      'Delivering clear, engaging presentations to clients, stakeholders, and internal teams.'),
  ('a1000000-0000-0000-0000-000000000009', 'c1000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Critical Thinking',      9, 'general',      'Evaluating information objectively to form well-reasoned judgements and decisions.'),
  ('a1000000-0000-0000-0000-000000000010', 'c1000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Creativity',            10, 'general',      'Generating novel ideas and innovative approaches to design and technical challenges.'),

  -- Frontend Development (0011–0016)
  ('a1000000-0000-0000-0000-000000000011', 'c1000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', 'React',                  1, 'job_specific', 'Component-based UI library for building interactive single-page and server-rendered applications.'),
  ('a1000000-0000-0000-0000-000000000012', 'c1000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', 'TypeScript',             2, 'job_specific', 'Typed superset of JavaScript improving code quality, refactorability, and IDE support.'),
  ('a1000000-0000-0000-0000-000000000013', 'c1000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', 'CSS / Sass',             3, 'job_specific', 'Styling languages covering responsive layouts, animations, and design-system token management.'),
  ('a1000000-0000-0000-0000-000000000014', 'c1000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', 'Vue',                    4, 'job_specific', 'Progressive framework for building reactive user interfaces with a gentle learning curve.'),
  ('a1000000-0000-0000-0000-000000000015', 'c1000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', 'Next.js',                5, 'job_specific', 'React meta-framework with SSR, static generation, API routes, and edge runtime support.'),
  ('a1000000-0000-0000-0000-000000000016', 'c1000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', 'Accessibility',          6, 'job_specific', 'Building WCAG-compliant interfaces usable by people with disabilities via ARIA and semantic HTML.'),

  -- Backend Development (0017–0022)
  ('a1000000-0000-0000-0000-000000000017', 'c1000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000001', 'Node.js',                1, 'job_specific', 'Server-side JavaScript runtime for building scalable APIs and microservices.'),
  ('a1000000-0000-0000-0000-000000000018', 'c1000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000001', 'Python',                 2, 'job_specific', 'Versatile language used for backend services, scripting, data processing, and automation.'),
  ('a1000000-0000-0000-0000-000000000019', 'c1000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000001', 'PostgreSQL',             3, 'job_specific', 'Advanced relational database with JSONB, full-text search, row-level security, and extensions.'),
  ('a1000000-0000-0000-0000-000000000020', 'c1000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000001', 'REST API Design',        4, 'job_specific', 'Designing clean, versioned, well-documented HTTP APIs following REST conventions.'),
  ('a1000000-0000-0000-0000-000000000021', 'c1000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000001', 'GraphQL',                5, 'job_specific', 'Query language and runtime for APIs that lets clients request exactly the data they need.'),
  ('a1000000-0000-0000-0000-000000000022', 'c1000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000001', 'System Design',          6, 'job_specific', 'Architecting distributed systems with load balancing, caching, queues, and fault tolerance.'),

  -- Design & UX (0023–0028)
  ('a1000000-0000-0000-0000-000000000023', 'c1000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000001', 'Figma',                  1, 'job_specific', 'Industry-standard design tool for wireframes, high-fidelity mockups, and interactive prototypes.'),
  ('a1000000-0000-0000-0000-000000000024', 'c1000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000001', 'User Research',          2, 'job_specific', 'Conducting interviews, usability tests, and surveys to inform evidence-based design decisions.'),
  ('a1000000-0000-0000-0000-000000000025', 'c1000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000001', 'Prototyping',            3, 'job_specific', 'Building low- and high-fidelity prototypes to validate concepts before development begins.'),
  ('a1000000-0000-0000-0000-000000000026', 'c1000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000001', 'Design Systems',         4, 'job_specific', 'Creating and maintaining component libraries and design tokens for consistent product UIs.'),
  ('a1000000-0000-0000-0000-000000000027', 'c1000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000001', 'Visual Design',          5, 'job_specific', 'Applying typography, colour theory, and composition to create polished, brand-aligned visuals.'),
  ('a1000000-0000-0000-0000-000000000028', 'c1000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000001', 'Interaction Design',     6, 'job_specific', 'Designing intuitive micro-interactions, transitions, and flows that guide users through products.'),

  -- DevOps & Infrastructure (0029–0034)
  ('a1000000-0000-0000-0000-000000000029', 'c1000000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000001', 'Docker / K8s',           1, 'job_specific', 'Containerisation and orchestration for consistent, scalable deployments across environments.'),
  ('a1000000-0000-0000-0000-000000000030', 'c1000000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000001', 'CI/CD Pipelines',        2, 'job_specific', 'Automating build, test, and deploy workflows with GitHub Actions, GitLab CI, or similar tools.'),
  ('a1000000-0000-0000-0000-000000000031', 'c1000000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000001', 'AWS / GCP',              3, 'job_specific', 'Cloud platforms for compute, storage, networking, databases, and managed services at scale.'),
  ('a1000000-0000-0000-0000-000000000032', 'c1000000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000001', 'Terraform',              4, 'job_specific', 'Infrastructure as Code tool for provisioning and managing cloud resources declaratively.'),
  ('a1000000-0000-0000-0000-000000000033', 'c1000000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000001', 'Monitoring',             5, 'job_specific', 'Observability using Prometheus, Grafana, or Datadog for metrics, logs, alerts, and traces.'),
  ('a1000000-0000-0000-0000-000000000034', 'c1000000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000001', 'Linting / Code Quality', 6, 'job_specific', 'Enforcing coding standards with ESLint, Prettier, SonarQube, and automated code review gates.'),

  -- Data & Analytics (0035–0039)
  ('a1000000-0000-0000-0000-000000000035', 'c1000000-0000-0000-0000-000000000006', '00000000-0000-0000-0000-000000000001', 'SQL Analytics',          1, 'job_specific', 'Writing complex queries, window functions, and CTEs to extract actionable business insights.'),
  ('a1000000-0000-0000-0000-000000000036', 'c1000000-0000-0000-0000-000000000006', '00000000-0000-0000-0000-000000000001', 'Data Visualization',     2, 'job_specific', 'Creating clear charts, dashboards, and reports that communicate data stories to stakeholders.'),
  ('a1000000-0000-0000-0000-000000000037', 'c1000000-0000-0000-0000-000000000006', '00000000-0000-0000-0000-000000000001', 'Python / Pandas',        3, 'job_specific', 'Data manipulation, cleaning, and exploratory analysis using Python data science libraries.'),
  ('a1000000-0000-0000-0000-000000000038', 'c1000000-0000-0000-0000-000000000006', '00000000-0000-0000-0000-000000000001', 'BI Tools',               4, 'job_specific', 'Building interactive dashboards and reports with Metabase, Looker, Tableau, or Power BI.'),
  ('a1000000-0000-0000-0000-000000000039', 'c1000000-0000-0000-0000-000000000006', '00000000-0000-0000-0000-000000000001', 'A/B Testing',            5, 'job_specific', 'Designing experiments, calculating sample sizes, and interpreting statistical significance correctly.'),

  -- Project Management (0040–0044)
  ('a1000000-0000-0000-0000-000000000040', 'c1000000-0000-0000-0000-000000000007', '00000000-0000-0000-0000-000000000001', 'Agile / Scrum',          1, 'job_specific', 'Running sprint ceremonies, managing backlogs, and facilitating continuous team improvement.'),
  ('a1000000-0000-0000-0000-000000000041', 'c1000000-0000-0000-0000-000000000007', '00000000-0000-0000-0000-000000000001', 'Stakeholder Management', 2, 'job_specific', 'Building relationships, aligning expectations, and communicating project status to key stakeholders.'),
  ('a1000000-0000-0000-0000-000000000042', 'c1000000-0000-0000-0000-000000000007', '00000000-0000-0000-0000-000000000001', 'Risk Management',        3, 'job_specific', 'Identifying, assessing, and mitigating project risks before they impact delivery.'),
  ('a1000000-0000-0000-0000-000000000043', 'c1000000-0000-0000-0000-000000000007', '00000000-0000-0000-0000-000000000001', 'Budgeting',              4, 'job_specific', 'Planning and tracking project budgets, forecasting costs, and managing resource allocation.'),
  ('a1000000-0000-0000-0000-000000000044', 'c1000000-0000-0000-0000-000000000007', '00000000-0000-0000-0000-000000000001', 'Client Communication',   5, 'job_specific', 'Managing client relationships, setting expectations, and delivering transparent project updates.'),

  -- Marketing & Content (0045–0049)
  ('a1000000-0000-0000-0000-000000000045', 'c1000000-0000-0000-0000-000000000008', '00000000-0000-0000-0000-000000000001', 'SEO',                    1, 'job_specific', 'Optimising on-page, technical, and off-page factors to improve organic search rankings and traffic.'),
  ('a1000000-0000-0000-0000-000000000046', 'c1000000-0000-0000-0000-000000000008', '00000000-0000-0000-0000-000000000001', 'Content Strategy',       2, 'job_specific', 'Planning, structuring, and governing content to meet audience needs and business objectives.'),
  ('a1000000-0000-0000-0000-000000000047', 'c1000000-0000-0000-0000-000000000008', '00000000-0000-0000-0000-000000000001', 'Social Media',           3, 'job_specific', 'Managing brand presence and running campaigns across LinkedIn, Instagram, and other platforms.'),
  ('a1000000-0000-0000-0000-000000000048', 'c1000000-0000-0000-0000-000000000008', '00000000-0000-0000-0000-000000000001', 'Copywriting',            4, 'job_specific', 'Writing persuasive, on-brand copy for web pages, ads, emails, and campaign materials.'),
  ('a1000000-0000-0000-0000-000000000049', 'c1000000-0000-0000-0000-000000000008', '00000000-0000-0000-0000-000000000001', 'Google Analytics',       5, 'job_specific', 'Setting up tracking, building reports, and interpreting web traffic data in GA4.');

-- ============================================================
-- Assessments (92 rows — 5-10 per employee, no duplicate employee+skill+type combos)
-- ============================================================
INSERT INTO assessments (employee_id, skill_id, level, assessment_type, assessed_at) VALUES

  -- e01 Alice Chen (Technical Lead, expert) — frontend, backend, devops, leadership
  ('e1000000-0000-0000-0000-000000000001', 'a1000000-0000-0000-0000-000000000011', 4, 'manager', now() - interval '14 days'),   -- React
  ('e1000000-0000-0000-0000-000000000001', 'a1000000-0000-0000-0000-000000000012', 4, 'manager', now() - interval '14 days'),   -- TypeScript
  ('e1000000-0000-0000-0000-000000000001', 'a1000000-0000-0000-0000-000000000015', 4, 'manager', now() - interval '14 days'),   -- Next.js
  ('e1000000-0000-0000-0000-000000000001', 'a1000000-0000-0000-0000-000000000017', 4, 'manager', now() - interval '20 days'),   -- Node.js
  ('e1000000-0000-0000-0000-000000000001', 'a1000000-0000-0000-0000-000000000022', 4, 'manager', now() - interval '20 days'),   -- System Design
  ('e1000000-0000-0000-0000-000000000001', 'a1000000-0000-0000-0000-000000000030', 4, 'self',    now() - interval '10 days'),   -- CI/CD Pipelines
  ('e1000000-0000-0000-0000-000000000001', 'a1000000-0000-0000-0000-000000000004', 4, 'self',    now() - interval '10 days'),   -- Communication
  ('e1000000-0000-0000-0000-000000000001', 'a1000000-0000-0000-0000-000000000001', 4, 'self',    now() - interval '10 days'),   -- English
  ('e1000000-0000-0000-0000-000000000001', 'a1000000-0000-0000-0000-000000000034', 3, 'self',    now() - interval '8 days'),    -- Linting / Code Quality

  -- e02 Bob Martinez (Senior Frontend Dev, intermediate)
  ('e1000000-0000-0000-0000-000000000002', 'a1000000-0000-0000-0000-000000000011', 4, 'manager', now() - interval '30 days'),   -- React
  ('e1000000-0000-0000-0000-000000000002', 'a1000000-0000-0000-0000-000000000012', 4, 'manager', now() - interval '30 days'),   -- TypeScript
  ('e1000000-0000-0000-0000-000000000002', 'a1000000-0000-0000-0000-000000000013', 3, 'manager', now() - interval '25 days'),   -- CSS / Sass
  ('e1000000-0000-0000-0000-000000000002', 'a1000000-0000-0000-0000-000000000015', 3, 'self',    now() - interval '22 days'),   -- Next.js
  ('e1000000-0000-0000-0000-000000000002', 'a1000000-0000-0000-0000-000000000016', 2, 'self',    now() - interval '18 days'),   -- Accessibility
  ('e1000000-0000-0000-0000-000000000002', 'a1000000-0000-0000-0000-000000000034', 2, 'self',    now() - interval '15 days'),   -- Linting / Code Quality
  ('e1000000-0000-0000-0000-000000000002', 'a1000000-0000-0000-0000-000000000001', 3, 'self',    now() - interval '12 days'),   -- English

  -- e03 Carol Wang (Frontend Developer, junior)
  ('e1000000-0000-0000-0000-000000000003', 'a1000000-0000-0000-0000-000000000011', 2, 'manager', now() - interval '40 days'),   -- React
  ('e1000000-0000-0000-0000-000000000003', 'a1000000-0000-0000-0000-000000000012', 2, 'manager', now() - interval '40 days'),   -- TypeScript
  ('e1000000-0000-0000-0000-000000000003', 'a1000000-0000-0000-0000-000000000013', 2, 'manager', now() - interval '35 days'),   -- CSS / Sass
  ('e1000000-0000-0000-0000-000000000003', 'a1000000-0000-0000-0000-000000000015', 1, 'self',    now() - interval '30 days'),   -- Next.js
  ('e1000000-0000-0000-0000-000000000003', 'a1000000-0000-0000-0000-000000000016', 1, 'self',    now() - interval '25 days'),   -- Accessibility
  ('e1000000-0000-0000-0000-000000000003', 'a1000000-0000-0000-0000-000000000034', 1, 'self',    now() - interval '20 days'),   -- Linting / Code Quality

  -- e04 David Kim (Senior Backend Dev, intermediate)
  ('e1000000-0000-0000-0000-000000000004', 'a1000000-0000-0000-0000-000000000017', 4, 'manager', now() - interval '45 days'),   -- Node.js
  ('e1000000-0000-0000-0000-000000000004', 'a1000000-0000-0000-0000-000000000019', 4, 'manager', now() - interval '45 days'),   -- PostgreSQL
  ('e1000000-0000-0000-0000-000000000004', 'a1000000-0000-0000-0000-000000000020', 3, 'manager', now() - interval '40 days'),   -- REST API Design
  ('e1000000-0000-0000-0000-000000000004', 'a1000000-0000-0000-0000-000000000021', 3, 'self',    now() - interval '35 days'),   -- GraphQL
  ('e1000000-0000-0000-0000-000000000004', 'a1000000-0000-0000-0000-000000000018', 2, 'self',    now() - interval '30 days'),   -- Python
  ('e1000000-0000-0000-0000-000000000004', 'a1000000-0000-0000-0000-000000000022', 3, 'self',    now() - interval '25 days'),   -- System Design
  ('e1000000-0000-0000-0000-000000000004', 'a1000000-0000-0000-0000-000000000034', 2, 'self',    now() - interval '20 days'),   -- Linting / Code Quality

  -- e05 Eve Johnson (Backend Developer, junior)
  ('e1000000-0000-0000-0000-000000000005', 'a1000000-0000-0000-0000-000000000017', 2, 'manager', now() - interval '35 days'),   -- Node.js
  ('e1000000-0000-0000-0000-000000000005', 'a1000000-0000-0000-0000-000000000019', 2, 'manager', now() - interval '35 days'),   -- PostgreSQL
  ('e1000000-0000-0000-0000-000000000005', 'a1000000-0000-0000-0000-000000000020', 2, 'manager', now() - interval '30 days'),   -- REST API Design
  ('e1000000-0000-0000-0000-000000000005', 'a1000000-0000-0000-0000-000000000021', 1, 'self',    now() - interval '25 days'),   -- GraphQL
  ('e1000000-0000-0000-0000-000000000005', 'a1000000-0000-0000-0000-000000000018', 1, 'self',    now() - interval '20 days'),   -- Python
  ('e1000000-0000-0000-0000-000000000005', 'a1000000-0000-0000-0000-000000000034', 1, 'self',    now() - interval '15 days'),   -- Linting / Code Quality

  -- e06 Frank Liu (DevOps Engineer, expert)
  ('e1000000-0000-0000-0000-000000000006', 'a1000000-0000-0000-0000-000000000029', 4, 'manager', now() - interval '60 days'),   -- Docker / K8s
  ('e1000000-0000-0000-0000-000000000006', 'a1000000-0000-0000-0000-000000000030', 4, 'manager', now() - interval '55 days'),   -- CI/CD Pipelines
  ('e1000000-0000-0000-0000-000000000006', 'a1000000-0000-0000-0000-000000000031', 4, 'manager', now() - interval '50 days'),   -- AWS / GCP
  ('e1000000-0000-0000-0000-000000000006', 'a1000000-0000-0000-0000-000000000032', 4, 'self',    now() - interval '45 days'),   -- Terraform
  ('e1000000-0000-0000-0000-000000000006', 'a1000000-0000-0000-0000-000000000033', 3, 'self',    now() - interval '40 days'),   -- Monitoring
  ('e1000000-0000-0000-0000-000000000006', 'a1000000-0000-0000-0000-000000000034', 3, 'self',    now() - interval '35 days'),   -- Linting / Code Quality
  ('e1000000-0000-0000-0000-000000000006', 'a1000000-0000-0000-0000-000000000022', 3, 'self',    now() - interval '30 days'),   -- System Design

  -- e07 Grace Taylor (QA Engineer, junior)
  ('e1000000-0000-0000-0000-000000000007', 'a1000000-0000-0000-0000-000000000034', 2, 'manager', now() - interval '28 days'),   -- Linting / Code Quality
  ('e1000000-0000-0000-0000-000000000007', 'a1000000-0000-0000-0000-000000000016', 2, 'manager', now() - interval '25 days'),   -- Accessibility
  ('e1000000-0000-0000-0000-000000000007', 'a1000000-0000-0000-0000-000000000005', 2, 'self',    now() - interval '22 days'),   -- Problem Solving
  ('e1000000-0000-0000-0000-000000000007', 'a1000000-0000-0000-0000-000000000003', 2, 'self',    now() - interval '18 days'),   -- Analytical Thinking
  ('e1000000-0000-0000-0000-000000000007', 'a1000000-0000-0000-0000-000000000011', 1, 'self',    now() - interval '14 days'),   -- React (knows basics for testing)
  ('e1000000-0000-0000-0000-000000000007', 'a1000000-0000-0000-0000-000000000017', 1, 'self',    now() - interval '10 days'),   -- Node.js (knows basics for testing)

  -- e08 Henry Brown (Lead Designer, expert)
  ('e1000000-0000-0000-0000-000000000008', 'a1000000-0000-0000-0000-000000000023', 4, 'self',    now() - interval '65 days'),   -- Figma
  ('e1000000-0000-0000-0000-000000000008', 'a1000000-0000-0000-0000-000000000024', 4, 'self',    now() - interval '60 days'),   -- User Research
  ('e1000000-0000-0000-0000-000000000008', 'a1000000-0000-0000-0000-000000000025', 4, 'self',    now() - interval '55 days'),   -- Prototyping
  ('e1000000-0000-0000-0000-000000000008', 'a1000000-0000-0000-0000-000000000026', 4, 'self',    now() - interval '50 days'),   -- Design Systems
  ('e1000000-0000-0000-0000-000000000008', 'a1000000-0000-0000-0000-000000000027', 4, 'self',    now() - interval '45 days'),   -- Visual Design
  ('e1000000-0000-0000-0000-000000000008', 'a1000000-0000-0000-0000-000000000028', 4, 'self',    now() - interval '40 days'),   -- Interaction Design
  ('e1000000-0000-0000-0000-000000000008', 'a1000000-0000-0000-0000-000000000016', 3, 'self',    now() - interval '35 days'),   -- Accessibility
  ('e1000000-0000-0000-0000-000000000008', 'a1000000-0000-0000-0000-000000000004', 4, 'self',    now() - interval '30 days'),   -- Communication

  -- e09 Iris Scott (UX/UI Designer, intermediate)
  ('e1000000-0000-0000-0000-000000000009', 'a1000000-0000-0000-0000-000000000023', 4, 'manager', now() - interval '55 days'),   -- Figma
  ('e1000000-0000-0000-0000-000000000009', 'a1000000-0000-0000-0000-000000000024', 3, 'manager', now() - interval '50 days'),   -- User Research
  ('e1000000-0000-0000-0000-000000000009', 'a1000000-0000-0000-0000-000000000025', 3, 'manager', now() - interval '45 days'),   -- Prototyping
  ('e1000000-0000-0000-0000-000000000009', 'a1000000-0000-0000-0000-000000000027', 3, 'self',    now() - interval '40 days'),   -- Visual Design
  ('e1000000-0000-0000-0000-000000000009', 'a1000000-0000-0000-0000-000000000028', 3, 'self',    now() - interval '35 days'),   -- Interaction Design
  ('e1000000-0000-0000-0000-000000000009', 'a1000000-0000-0000-0000-000000000026', 2, 'self',    now() - interval '30 days'),   -- Design Systems
  ('e1000000-0000-0000-0000-000000000009', 'a1000000-0000-0000-0000-000000000016', 2, 'self',    now() - interval '25 days'),   -- Accessibility

  -- e10 Jack Davis (Junior Designer, junior)
  ('e1000000-0000-0000-0000-000000000010', 'a1000000-0000-0000-0000-000000000023', 2, 'manager', now() - interval '30 days'),   -- Figma
  ('e1000000-0000-0000-0000-000000000010', 'a1000000-0000-0000-0000-000000000027', 1, 'manager', now() - interval '28 days'),   -- Visual Design
  ('e1000000-0000-0000-0000-000000000010', 'a1000000-0000-0000-0000-000000000025', 1, 'self',    now() - interval '22 days'),   -- Prototyping
  ('e1000000-0000-0000-0000-000000000010', 'a1000000-0000-0000-0000-000000000028', 1, 'self',    now() - interval '18 days'),   -- Interaction Design
  ('e1000000-0000-0000-0000-000000000010', 'a1000000-0000-0000-0000-000000000010', 2, 'self',    now() - interval '14 days'),   -- Creativity

  -- e11 Karen White (Content Strategist, intermediate)
  ('e1000000-0000-0000-0000-000000000011', 'a1000000-0000-0000-0000-000000000046', 4, 'manager', now() - interval '50 days'),   -- Content Strategy
  ('e1000000-0000-0000-0000-000000000011', 'a1000000-0000-0000-0000-000000000048', 3, 'manager', now() - interval '45 days'),   -- Copywriting
  ('e1000000-0000-0000-0000-000000000011', 'a1000000-0000-0000-0000-000000000045', 3, 'manager', now() - interval '40 days'),   -- SEO
  ('e1000000-0000-0000-0000-000000000011', 'a1000000-0000-0000-0000-000000000047', 3, 'self',    now() - interval '35 days'),   -- Social Media
  ('e1000000-0000-0000-0000-000000000011', 'a1000000-0000-0000-0000-000000000049', 2, 'self',    now() - interval '30 days'),   -- Google Analytics
  ('e1000000-0000-0000-0000-000000000011', 'a1000000-0000-0000-0000-000000000039', 2, 'self',    now() - interval '25 days'),   -- A/B Testing

  -- e12 Leo Anderson (SEO Specialist, intermediate)
  ('e1000000-0000-0000-0000-000000000012', 'a1000000-0000-0000-0000-000000000045', 4, 'manager', now() - interval '40 days'),   -- SEO
  ('e1000000-0000-0000-0000-000000000012', 'a1000000-0000-0000-0000-000000000049', 4, 'manager', now() - interval '38 days'),   -- Google Analytics
  ('e1000000-0000-0000-0000-000000000012', 'a1000000-0000-0000-0000-000000000046', 3, 'self',    now() - interval '32 days'),   -- Content Strategy
  ('e1000000-0000-0000-0000-000000000012', 'a1000000-0000-0000-0000-000000000047', 3, 'self',    now() - interval '28 days'),   -- Social Media
  ('e1000000-0000-0000-0000-000000000012', 'a1000000-0000-0000-0000-000000000039', 2, 'self',    now() - interval '22 days'),   -- A/B Testing
  ('e1000000-0000-0000-0000-000000000012', 'a1000000-0000-0000-0000-000000000048', 2, 'self',    now() - interval '18 days'),   -- Copywriting

  -- e13 Maya Patel (Head of Projects, manager)
  ('e1000000-0000-0000-0000-000000000013', 'a1000000-0000-0000-0000-000000000040', 4, 'self',    now() - interval '70 days'),   -- Agile / Scrum
  ('e1000000-0000-0000-0000-000000000013', 'a1000000-0000-0000-0000-000000000041', 4, 'self',    now() - interval '65 days'),   -- Stakeholder Management
  ('e1000000-0000-0000-0000-000000000013', 'a1000000-0000-0000-0000-000000000044', 4, 'self',    now() - interval '60 days'),   -- Client Communication
  ('e1000000-0000-0000-0000-000000000013', 'a1000000-0000-0000-0000-000000000042', 4, 'self',    now() - interval '55 days'),   -- Risk Management
  ('e1000000-0000-0000-0000-000000000013', 'a1000000-0000-0000-0000-000000000043', 3, 'self',    now() - interval '50 days'),   -- Budgeting
  ('e1000000-0000-0000-0000-000000000013', 'a1000000-0000-0000-0000-000000000008', 4, 'self',    now() - interval '45 days'),   -- Presentation Skills
  ('e1000000-0000-0000-0000-000000000013', 'a1000000-0000-0000-0000-000000000004', 4, 'self',    now() - interval '40 days'),   -- Communication

  -- e14 Noah Fischer (Project Manager, intermediate)
  ('e1000000-0000-0000-0000-000000000014', 'a1000000-0000-0000-0000-000000000040', 3, 'manager', now() - interval '35 days'),   -- Agile / Scrum
  ('e1000000-0000-0000-0000-000000000014', 'a1000000-0000-0000-0000-000000000041', 3, 'manager', now() - interval '30 days'),   -- Stakeholder Management
  ('e1000000-0000-0000-0000-000000000014', 'a1000000-0000-0000-0000-000000000044', 3, 'self',    now() - interval '25 days'),   -- Client Communication
  ('e1000000-0000-0000-0000-000000000014', 'a1000000-0000-0000-0000-000000000042', 2, 'self',    now() - interval '20 days'),   -- Risk Management
  ('e1000000-0000-0000-0000-000000000014', 'a1000000-0000-0000-0000-000000000043', 2, 'self',    now() - interval '15 days'),   -- Budgeting
  ('e1000000-0000-0000-0000-000000000014', 'a1000000-0000-0000-0000-000000000008', 3, 'self',    now() - interval '10 days'),   -- Presentation Skills

  -- e15 Olivia Müller (Junior PM, junior)
  ('e1000000-0000-0000-0000-000000000015', 'a1000000-0000-0000-0000-000000000040', 2, 'manager', now() - interval '20 days'),   -- Agile / Scrum
  ('e1000000-0000-0000-0000-000000000015', 'a1000000-0000-0000-0000-000000000044', 1, 'manager', now() - interval '18 days'),   -- Client Communication
  ('e1000000-0000-0000-0000-000000000015', 'a1000000-0000-0000-0000-000000000041', 1, 'self',    now() - interval '14 days'),   -- Stakeholder Management
  ('e1000000-0000-0000-0000-000000000015', 'a1000000-0000-0000-0000-000000000006', 2, 'self',    now() - interval '10 days'),   -- Time Management
  ('e1000000-0000-0000-0000-000000000015', 'a1000000-0000-0000-0000-000000000007', 2, 'self',    now() - interval '7 days');    -- Teamwork

-- ============================================================
-- Skill requirements (6 agency-relevant gaps)
-- ============================================================
INSERT INTO skill_requirements (org_id, skill_id, team, required_count, min_level, priority) VALUES
  ('00000000-0000-0000-0000-000000000001', 'a1000000-0000-0000-0000-000000000045', NULL,               3, 3, 'critical'),  -- SEO: need 3 org-wide at level 3+
  ('00000000-0000-0000-0000-000000000001', 'a1000000-0000-0000-0000-000000000039', NULL,               2, 2, 'high'),      -- A/B Testing: need 2 org-wide at level 2+
  ('00000000-0000-0000-0000-000000000001', 'a1000000-0000-0000-0000-000000000026', 'Design & Content', 2, 3, 'medium'),    -- Design Systems: need 2 in Design & Content at level 3+
  ('00000000-0000-0000-0000-000000000001', 'a1000000-0000-0000-0000-000000000034', 'Development',      3, 2, 'high'),      -- Linting/Code Quality: need 3 in Development at level 2+
  ('00000000-0000-0000-0000-000000000001', 'a1000000-0000-0000-0000-000000000016', NULL,               2, 3, 'high'),      -- Accessibility: need 2 org-wide at level 3+
  ('00000000-0000-0000-0000-000000000001', 'a1000000-0000-0000-0000-000000000018', NULL,               2, 2, 'medium');    -- Python: need 2 org-wide at level 2+

-- ============================================================
-- Activity log (12 entries)
-- ============================================================
INSERT INTO activity_log (org_id, employee_id, action, skill_id, old_level, new_level, created_at) VALUES
  ('00000000-0000-0000-0000-000000000001', 'e1000000-0000-0000-0000-000000000001', 'level_up',     'a1000000-0000-0000-0000-000000000022', 3, 4, now() - interval '2 days'),    -- Alice: System Design 3→4
  ('00000000-0000-0000-0000-000000000001', 'e1000000-0000-0000-0000-000000000006', 'level_up',     'a1000000-0000-0000-0000-000000000032', 3, 4, now() - interval '4 days'),    -- Frank: Terraform 3→4
  ('00000000-0000-0000-0000-000000000001', 'e1000000-0000-0000-0000-000000000009', 'level_up',     'a1000000-0000-0000-0000-000000000026', 1, 2, now() - interval '6 days'),    -- Iris: Design Systems 1→2
  ('00000000-0000-0000-0000-000000000001', 'e1000000-0000-0000-0000-000000000011', 'new_skill',    'a1000000-0000-0000-0000-000000000039', NULL, 2, now() - interval '8 days'),  -- Karen: new A/B Testing skill
  ('00000000-0000-0000-0000-000000000001', 'e1000000-0000-0000-0000-000000000012', 'level_up',     'a1000000-0000-0000-0000-000000000045', 3, 4, now() - interval '10 days'),   -- Leo: SEO 3→4
  ('00000000-0000-0000-0000-000000000001', 'e1000000-0000-0000-0000-000000000002', 'level_up',     'a1000000-0000-0000-0000-000000000015', 2, 3, now() - interval '12 days'),   -- Bob: Next.js 2→3
  ('00000000-0000-0000-0000-000000000001', 'e1000000-0000-0000-0000-000000000004', 'certification','a1000000-0000-0000-0000-000000000019', NULL, NULL, now() - interval '14 days'), -- David: PostgreSQL cert
  ('00000000-0000-0000-0000-000000000001', 'e1000000-0000-0000-0000-000000000014', 'assessment',   'a1000000-0000-0000-0000-000000000040', NULL, NULL, now() - interval '16 days'), -- Noah: Agile assessment
  ('00000000-0000-0000-0000-000000000001', 'e1000000-0000-0000-0000-000000000007', 'new_skill',    'a1000000-0000-0000-0000-000000000016', NULL, 2, now() - interval '18 days'), -- Grace: new Accessibility skill
  ('00000000-0000-0000-0000-000000000001', 'e1000000-0000-0000-0000-000000000005', 'level_up',     'a1000000-0000-0000-0000-000000000017', 1, 2, now() - interval '20 days'),   -- Eve: Node.js 1→2
  ('00000000-0000-0000-0000-000000000001', 'e1000000-0000-0000-0000-000000000013', 'certification','a1000000-0000-0000-0000-000000000041', NULL, NULL, now() - interval '22 days'), -- Maya: Stakeholder Mgmt cert
  ('00000000-0000-0000-0000-000000000001', 'e1000000-0000-0000-0000-000000000003', 'new_skill',    'a1000000-0000-0000-0000-000000000016', NULL, 1, now() - interval '25 days'); -- Carol: new Accessibility skill

-- ============================================================
-- Roles (10) — no level column (dropped in 20260407100000)
-- ============================================================
INSERT INTO roles (id, org_id, name, description) VALUES
  ('b1000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001',
   'UX/UI Designer',
   'Designs user interfaces and experiences, conducts research, and creates prototypes.'),
  ('b1000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001',
   'Frontend Developer',
   'Builds responsive web applications with modern JavaScript frameworks.'),
  ('b1000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000001',
   'Backend Developer',
   'Develops server-side logic, APIs, and database architecture.'),
  ('b1000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000001',
   'Full Stack Developer',
   'Works across the entire stack from frontend to backend and infrastructure.'),
  ('b1000000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000001',
   'DevOps Engineer',
   'Manages CI/CD pipelines, cloud infrastructure, and deployment automation.'),
  ('b1000000-0000-0000-0000-000000000006', '00000000-0000-0000-0000-000000000001',
   'Project Manager',
   'Coordinates cross-functional teams, manages timelines, and communicates with clients.'),
  ('b1000000-0000-0000-0000-000000000007', '00000000-0000-0000-0000-000000000001',
   'Data Analyst',
   'Analyses data, builds dashboards, and derives actionable insights.'),
  ('b1000000-0000-0000-0000-000000000008', '00000000-0000-0000-0000-000000000001',
   'Content Strategist',
   'Plans and oversees content creation, SEO, and brand messaging.'),
  ('b1000000-0000-0000-0000-000000000009', '00000000-0000-0000-0000-000000000001',
   'QA Engineer',
   'Ensures product quality through manual and automated testing strategies.'),
  ('b1000000-0000-0000-0000-000000000010', '00000000-0000-0000-0000-000000000001',
   'Technical Lead',
   'Guides architecture decisions, mentors engineers, and drives technical standards.');

-- ============================================================
-- Role ↔ Skill Set mappings
-- Maps each role to the skill sets it requires
-- ============================================================
INSERT INTO role_skill_sets (role_id, skill_set_id, priority) VALUES
  -- UX/UI Designer → Design & UX (critical), Frontend (medium)
  ('b1000000-0000-0000-0000-000000000001', 'c1000000-0000-0000-0000-000000000004', 'critical'),
  ('b1000000-0000-0000-0000-000000000001', 'c1000000-0000-0000-0000-000000000002', 'medium'),

  -- Frontend Developer → Frontend (critical), General (medium)
  ('b1000000-0000-0000-0000-000000000002', 'c1000000-0000-0000-0000-000000000002', 'critical'),
  ('b1000000-0000-0000-0000-000000000002', 'c1000000-0000-0000-0000-000000000001', 'medium'),

  -- Backend Developer → Backend (critical), General (medium)
  ('b1000000-0000-0000-0000-000000000003', 'c1000000-0000-0000-0000-000000000003', 'critical'),
  ('b1000000-0000-0000-0000-000000000003', 'c1000000-0000-0000-0000-000000000001', 'medium'),

  -- Full Stack Developer → Frontend (critical), Backend (critical), General (medium)
  ('b1000000-0000-0000-0000-000000000004', 'c1000000-0000-0000-0000-000000000002', 'critical'),
  ('b1000000-0000-0000-0000-000000000004', 'c1000000-0000-0000-0000-000000000003', 'critical'),
  ('b1000000-0000-0000-0000-000000000004', 'c1000000-0000-0000-0000-000000000001', 'medium'),

  -- DevOps Engineer → DevOps & Infrastructure (critical), General (medium)
  ('b1000000-0000-0000-0000-000000000005', 'c1000000-0000-0000-0000-000000000005', 'critical'),
  ('b1000000-0000-0000-0000-000000000005', 'c1000000-0000-0000-0000-000000000001', 'medium'),

  -- Project Manager → Project Management (critical), General (high)
  ('b1000000-0000-0000-0000-000000000006', 'c1000000-0000-0000-0000-000000000007', 'critical'),
  ('b1000000-0000-0000-0000-000000000006', 'c1000000-0000-0000-0000-000000000001', 'high'),

  -- Data Analyst → Data & Analytics (critical), Marketing & Content (low)
  ('b1000000-0000-0000-0000-000000000007', 'c1000000-0000-0000-0000-000000000006', 'critical'),
  ('b1000000-0000-0000-0000-000000000007', 'c1000000-0000-0000-0000-000000000008', 'low'),

  -- Content Strategist → Marketing & Content (critical), Data & Analytics (low)
  ('b1000000-0000-0000-0000-000000000008', 'c1000000-0000-0000-0000-000000000008', 'critical'),
  ('b1000000-0000-0000-0000-000000000008', 'c1000000-0000-0000-0000-000000000006', 'low'),

  -- QA Engineer → General (critical), DevOps (high), Frontend (medium)
  ('b1000000-0000-0000-0000-000000000009', 'c1000000-0000-0000-0000-000000000001', 'critical'),
  ('b1000000-0000-0000-0000-000000000009', 'c1000000-0000-0000-0000-000000000005', 'high'),
  ('b1000000-0000-0000-0000-000000000009', 'c1000000-0000-0000-0000-000000000002', 'medium'),

  -- Technical Lead → Backend (critical), Frontend (critical), DevOps (high), General (high), Project Mgmt (medium)
  ('b1000000-0000-0000-0000-000000000010', 'c1000000-0000-0000-0000-000000000003', 'critical'),
  ('b1000000-0000-0000-0000-000000000010', 'c1000000-0000-0000-0000-000000000002', 'critical'),
  ('b1000000-0000-0000-0000-000000000010', 'c1000000-0000-0000-0000-000000000005', 'high'),
  ('b1000000-0000-0000-0000-000000000010', 'c1000000-0000-0000-0000-000000000001', 'high'),
  ('b1000000-0000-0000-0000-000000000010', 'c1000000-0000-0000-0000-000000000007', 'medium');

-- ============================================================
-- Assign roles to employees
-- ============================================================
UPDATE employees SET role_id = 'b1000000-0000-0000-0000-000000000010' WHERE id = 'e1000000-0000-0000-0000-000000000001';  -- Alice: Technical Lead
UPDATE employees SET role_id = 'b1000000-0000-0000-0000-000000000002' WHERE id = 'e1000000-0000-0000-0000-000000000002';  -- Bob: Frontend Developer
UPDATE employees SET role_id = 'b1000000-0000-0000-0000-000000000002' WHERE id = 'e1000000-0000-0000-0000-000000000003';  -- Carol: Frontend Developer
UPDATE employees SET role_id = 'b1000000-0000-0000-0000-000000000003' WHERE id = 'e1000000-0000-0000-0000-000000000004';  -- David: Backend Developer
UPDATE employees SET role_id = 'b1000000-0000-0000-0000-000000000003' WHERE id = 'e1000000-0000-0000-0000-000000000005';  -- Eve: Backend Developer
UPDATE employees SET role_id = 'b1000000-0000-0000-0000-000000000005' WHERE id = 'e1000000-0000-0000-0000-000000000006';  -- Frank: DevOps Engineer
UPDATE employees SET role_id = 'b1000000-0000-0000-0000-000000000009' WHERE id = 'e1000000-0000-0000-0000-000000000007';  -- Grace: QA Engineer
UPDATE employees SET role_id = 'b1000000-0000-0000-0000-000000000001' WHERE id = 'e1000000-0000-0000-0000-000000000008';  -- Henry: UX/UI Designer
UPDATE employees SET role_id = 'b1000000-0000-0000-0000-000000000001' WHERE id = 'e1000000-0000-0000-0000-000000000009';  -- Iris: UX/UI Designer
UPDATE employees SET role_id = 'b1000000-0000-0000-0000-000000000001' WHERE id = 'e1000000-0000-0000-0000-000000000010';  -- Jack: UX/UI Designer
UPDATE employees SET role_id = 'b1000000-0000-0000-0000-000000000008' WHERE id = 'e1000000-0000-0000-0000-000000000011';  -- Karen: Content Strategist
UPDATE employees SET role_id = 'b1000000-0000-0000-0000-000000000008' WHERE id = 'e1000000-0000-0000-0000-000000000012';  -- Leo: Content Strategist (SEO focus)
UPDATE employees SET role_id = 'b1000000-0000-0000-0000-000000000006' WHERE id = 'e1000000-0000-0000-0000-000000000013';  -- Maya: Project Manager
UPDATE employees SET role_id = 'b1000000-0000-0000-0000-000000000006' WHERE id = 'e1000000-0000-0000-0000-000000000014';  -- Noah: Project Manager
UPDATE employees SET role_id = 'b1000000-0000-0000-0000-000000000006' WHERE id = 'e1000000-0000-0000-0000-000000000015';  -- Olivia: Project Manager

-- ============================================================
-- Link admin auth user → Novalutions org + Alice employee
-- (trigger already created the profiles row on auth.users insert above)
-- ============================================================
UPDATE profiles
SET org_id      = '00000000-0000-0000-0000-000000000001',
    employee_id = 'e1000000-0000-0000-0000-000000000001',
    org_role    = 'owner'
WHERE id = '00000000-0000-0000-0000-000000000099';

-- Org membership (owner)
INSERT INTO org_memberships (user_id, org_id, role, employee_id) VALUES
  ('00000000-0000-0000-0000-000000000099', '00000000-0000-0000-0000-000000000001', 'owner', 'e1000000-0000-0000-0000-000000000001');

-- Local dev premium code
INSERT INTO app_secrets (key, value)
VALUES ('premium_code', 'SKIRU-PRO-2026')
ON CONFLICT (key) DO UPDATE SET value = 'SKIRU-PRO-2026';
