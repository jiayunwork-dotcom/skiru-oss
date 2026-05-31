-- Add skill_type to distinguish general vs job-specific skills
ALTER TABLE skills ADD COLUMN IF NOT EXISTS skill_type TEXT NOT NULL DEFAULT 'job_specific';
DO $$ BEGIN
  ALTER TABLE skills ADD CONSTRAINT skills_skill_type_check CHECK (skill_type IN ('general', 'job_specific'));
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- Extend create_organization to seed default roles and skills
CREATE OR REPLACE FUNCTION create_organization(
  p_org_name TEXT,
  p_full_name TEXT DEFAULT ''
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID;
  v_user_email TEXT;
  v_org_id UUID;
  v_emp_id UUID;
  v_slug TEXT;
  v_name TEXT;
  -- Category IDs
  v_cat_general UUID;
  v_cat_frontend UUID;
  v_cat_backend UUID;
  v_cat_design UUID;
  v_cat_devops UUID;
  v_cat_data UUID;
  v_cat_pm UUID;
  v_cat_marketing UUID;
BEGIN
  -- Get current user
  v_user_id := auth.uid();
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  -- Check user doesn't already have an org
  IF EXISTS (SELECT 1 FROM profiles WHERE id = v_user_id AND org_id IS NOT NULL) THEN
    RAISE EXCEPTION 'User already belongs to an organization';
  END IF;

  -- Get user email
  SELECT email INTO v_user_email FROM auth.users WHERE id = v_user_id;

  -- Sanitize inputs
  v_name := LEFT(TRIM(p_org_name), 100);
  IF v_name = '' THEN
    RAISE EXCEPTION 'Organization name is required';
  END IF;

  -- Generate slug
  v_slug := LOWER(REGEXP_REPLACE(v_name, '[^a-zA-Z0-9]+', '-', 'g'));
  v_slug := TRIM(BOTH '-' FROM v_slug);
  v_slug := v_slug || '-' || LEFT(gen_random_uuid()::text, 6);

  -- Create org
  INSERT INTO organizations (name, slug)
  VALUES (v_name, v_slug)
  RETURNING id INTO v_org_id;

  -- Create employee
  INSERT INTO employees (org_id, email, full_name, role, hired_at)
  VALUES (v_org_id, v_user_email, COALESCE(NULLIF(TRIM(p_full_name), ''), SPLIT_PART(v_user_email, '@', 1)), 'Admin', CURRENT_DATE)
  RETURNING id INTO v_emp_id;

  -- Create membership
  INSERT INTO org_memberships (user_id, org_id, role, employee_id)
  VALUES (v_user_id, v_org_id, 'owner', v_emp_id);

  -- Update profile
  UPDATE profiles
  SET org_id = v_org_id, employee_id = v_emp_id, org_role = 'owner'
  WHERE id = v_user_id;

  ---------------------------------------------------------------------------
  -- Seed default skill categories
  ---------------------------------------------------------------------------
  INSERT INTO skill_categories (id, org_id, name, sort_order) VALUES
    (gen_random_uuid(), v_org_id, 'General & Soft Skills', 1)
  RETURNING id INTO v_cat_general;

  INSERT INTO skill_categories (id, org_id, name, sort_order) VALUES
    (gen_random_uuid(), v_org_id, 'Frontend Development', 2)
  RETURNING id INTO v_cat_frontend;

  INSERT INTO skill_categories (id, org_id, name, sort_order) VALUES
    (gen_random_uuid(), v_org_id, 'Backend Development', 3)
  RETURNING id INTO v_cat_backend;

  INSERT INTO skill_categories (id, org_id, name, sort_order) VALUES
    (gen_random_uuid(), v_org_id, 'Design & UX', 4)
  RETURNING id INTO v_cat_design;

  INSERT INTO skill_categories (id, org_id, name, sort_order) VALUES
    (gen_random_uuid(), v_org_id, 'DevOps & Infrastructure', 5)
  RETURNING id INTO v_cat_devops;

  INSERT INTO skill_categories (id, org_id, name, sort_order) VALUES
    (gen_random_uuid(), v_org_id, 'Data & Analytics', 6)
  RETURNING id INTO v_cat_data;

  INSERT INTO skill_categories (id, org_id, name, sort_order) VALUES
    (gen_random_uuid(), v_org_id, 'Project Management', 7)
  RETURNING id INTO v_cat_pm;

  INSERT INTO skill_categories (id, org_id, name, sort_order) VALUES
    (gen_random_uuid(), v_org_id, 'Marketing & Content', 8)
  RETURNING id INTO v_cat_marketing;

  ---------------------------------------------------------------------------
  -- Seed default skills — General (soft / cross-cutting)
  ---------------------------------------------------------------------------
  INSERT INTO skills (org_id, category_id, name, sort_order, skill_type, description) VALUES
    (v_org_id, v_cat_general, 'English',             1, 'general', 'Professional written and spoken English for client communication and documentation.'),
    (v_org_id, v_cat_general, 'German',              2, 'general', 'Professional written and spoken German for local client engagements and contracts.'),
    (v_org_id, v_cat_general, 'Analytical Thinking', 3, 'general', 'Breaking down complex problems into structured, actionable components.'),
    (v_org_id, v_cat_general, 'Communication',       4, 'general', 'Clearly conveying ideas across written, verbal, and visual channels.'),
    (v_org_id, v_cat_general, 'Problem Solving',     5, 'general', 'Identifying root causes and delivering pragmatic, lasting solutions.'),
    (v_org_id, v_cat_general, 'Time Management',     6, 'general', 'Prioritising tasks, managing deadlines, and delivering on time across concurrent projects.'),
    (v_org_id, v_cat_general, 'Teamwork',            7, 'general', 'Collaborating effectively within cross-functional teams to achieve shared goals.'),
    (v_org_id, v_cat_general, 'Presentation Skills', 8, 'general', 'Delivering clear, engaging presentations to clients, stakeholders, and internal teams.'),
    (v_org_id, v_cat_general, 'Critical Thinking',   9, 'general', 'Evaluating information objectively to form well-reasoned judgements and decisions.'),
    (v_org_id, v_cat_general, 'Creativity',         10, 'general', 'Generating novel ideas and innovative approaches to design and technical challenges.');

  ---------------------------------------------------------------------------
  -- Seed default skills — Job-specific
  ---------------------------------------------------------------------------
  -- Frontend
  INSERT INTO skills (org_id, category_id, name, sort_order, skill_type, description) VALUES
    (v_org_id, v_cat_frontend, 'React',         1, 'job_specific', 'Component-based UI library for building interactive single-page and server-rendered applications.'),
    (v_org_id, v_cat_frontend, 'TypeScript',    2, 'job_specific', 'Typed superset of JavaScript improving code quality, refactorability, and IDE support.'),
    (v_org_id, v_cat_frontend, 'CSS / Sass',    3, 'job_specific', 'Styling languages covering responsive layouts, animations, and design-system token management.'),
    (v_org_id, v_cat_frontend, 'Vue',           4, 'job_specific', 'Progressive framework for building reactive user interfaces with a gentle learning curve.'),
    (v_org_id, v_cat_frontend, 'Next.js',       5, 'job_specific', 'React meta-framework with SSR, static generation, API routes, and edge runtime support.'),
    (v_org_id, v_cat_frontend, 'Accessibility', 6, 'job_specific', 'Building WCAG-compliant interfaces usable by people with disabilities via ARIA and semantic HTML.');

  -- Backend
  INSERT INTO skills (org_id, category_id, name, sort_order, skill_type, description) VALUES
    (v_org_id, v_cat_backend, 'Node.js',         1, 'job_specific', 'Server-side JavaScript runtime for building scalable APIs and microservices.'),
    (v_org_id, v_cat_backend, 'Python',          2, 'job_specific', 'Versatile language used for backend services, scripting, data processing, and automation.'),
    (v_org_id, v_cat_backend, 'PostgreSQL',      3, 'job_specific', 'Advanced relational database with JSONB, full-text search, row-level security, and extensions.'),
    (v_org_id, v_cat_backend, 'REST API Design', 4, 'job_specific', 'Designing clean, versioned, well-documented HTTP APIs following REST conventions.'),
    (v_org_id, v_cat_backend, 'GraphQL',         5, 'job_specific', 'Query language and runtime for APIs that lets clients request exactly the data they need.'),
    (v_org_id, v_cat_backend, 'System Design',   6, 'job_specific', 'Architecting distributed systems with load balancing, caching, queues, and fault tolerance.');

  -- Design & UX
  INSERT INTO skills (org_id, category_id, name, sort_order, skill_type, description) VALUES
    (v_org_id, v_cat_design, 'Figma',              1, 'job_specific', 'Industry-standard design tool for wireframes, high-fidelity mockups, and interactive prototypes.'),
    (v_org_id, v_cat_design, 'User Research',      2, 'job_specific', 'Conducting interviews, usability tests, and surveys to inform evidence-based design decisions.'),
    (v_org_id, v_cat_design, 'Prototyping',        3, 'job_specific', 'Building low- and high-fidelity prototypes to validate concepts before development begins.'),
    (v_org_id, v_cat_design, 'Design Systems',     4, 'job_specific', 'Creating and maintaining component libraries and design tokens for consistent product UIs.'),
    (v_org_id, v_cat_design, 'Visual Design',      5, 'job_specific', 'Applying typography, colour theory, and composition to create polished, brand-aligned visuals.'),
    (v_org_id, v_cat_design, 'Interaction Design', 6, 'job_specific', 'Designing intuitive micro-interactions, transitions, and flows that guide users through products.');

  -- DevOps
  INSERT INTO skills (org_id, category_id, name, sort_order, skill_type, description) VALUES
    (v_org_id, v_cat_devops, 'Docker / K8s',          1, 'job_specific', 'Containerisation and orchestration for consistent, scalable deployments across environments.'),
    (v_org_id, v_cat_devops, 'CI/CD Pipelines',       2, 'job_specific', 'Automating build, test, and deploy workflows with GitHub Actions, GitLab CI, or similar tools.'),
    (v_org_id, v_cat_devops, 'AWS / GCP',             3, 'job_specific', 'Cloud platforms for compute, storage, networking, databases, and managed services at scale.'),
    (v_org_id, v_cat_devops, 'Terraform',             4, 'job_specific', 'Infrastructure as Code tool for provisioning and managing cloud resources declaratively.'),
    (v_org_id, v_cat_devops, 'Monitoring',            5, 'job_specific', 'Observability using Prometheus, Grafana, or Datadog for metrics, logs, alerts, and traces.'),
    (v_org_id, v_cat_devops, 'Linting / Code Quality',6, 'job_specific', 'Enforcing coding standards with ESLint, Prettier, SonarQube, and automated code review gates.');

  -- Data & Analytics
  INSERT INTO skills (org_id, category_id, name, sort_order, skill_type, description) VALUES
    (v_org_id, v_cat_data, 'SQL Analytics',      1, 'job_specific', 'Writing complex queries, window functions, and CTEs to extract actionable business insights.'),
    (v_org_id, v_cat_data, 'Data Visualization', 2, 'job_specific', 'Creating clear charts, dashboards, and reports that communicate data stories to stakeholders.'),
    (v_org_id, v_cat_data, 'Python / Pandas',    3, 'job_specific', 'Data manipulation, cleaning, and exploratory analysis using Python data science libraries.'),
    (v_org_id, v_cat_data, 'BI Tools',           4, 'job_specific', 'Building interactive dashboards and reports with Metabase, Looker, Tableau, or Power BI.'),
    (v_org_id, v_cat_data, 'A/B Testing',        5, 'job_specific', 'Designing experiments, calculating sample sizes, and interpreting statistical significance correctly.');

  -- Project Management
  INSERT INTO skills (org_id, category_id, name, sort_order, skill_type, description) VALUES
    (v_org_id, v_cat_pm, 'Agile / Scrum',          1, 'job_specific', 'Running sprint ceremonies, managing backlogs, and facilitating continuous team improvement.'),
    (v_org_id, v_cat_pm, 'Stakeholder Management', 2, 'job_specific', 'Building relationships, aligning expectations, and communicating project status to key stakeholders.'),
    (v_org_id, v_cat_pm, 'Risk Management',        3, 'job_specific', 'Identifying, assessing, and mitigating project risks before they impact delivery.'),
    (v_org_id, v_cat_pm, 'Budgeting',              4, 'job_specific', 'Planning and tracking project budgets, forecasting costs, and managing resource allocation.'),
    (v_org_id, v_cat_pm, 'Client Communication',   5, 'job_specific', 'Managing client relationships, setting expectations, and delivering transparent project updates.');

  -- Marketing & Content
  INSERT INTO skills (org_id, category_id, name, sort_order, skill_type, description) VALUES
    (v_org_id, v_cat_marketing, 'SEO',              1, 'job_specific', 'Optimising on-page, technical, and off-page factors to improve organic search rankings and traffic.'),
    (v_org_id, v_cat_marketing, 'Content Strategy', 2, 'job_specific', 'Planning, structuring, and governing content to meet audience needs and business objectives.'),
    (v_org_id, v_cat_marketing, 'Social Media',     3, 'job_specific', 'Managing brand presence and running campaigns across LinkedIn, Instagram, and other platforms.'),
    (v_org_id, v_cat_marketing, 'Copywriting',      4, 'job_specific', 'Writing persuasive, on-brand copy for web pages, ads, emails, and campaign materials.'),
    (v_org_id, v_cat_marketing, 'Google Analytics', 5, 'job_specific', 'Setting up tracking, building reports, and interpreting web traffic data in GA4.');

  ---------------------------------------------------------------------------
  -- Seed 10 default roles for a digital agency
  ---------------------------------------------------------------------------
  INSERT INTO roles (org_id, name, description) VALUES
    (v_org_id, 'UX/UI Designer',       'Designs user interfaces and experiences, conducts research, and creates prototypes.'),
    (v_org_id, 'Frontend Developer',   'Builds responsive web applications with modern JavaScript frameworks.'),
    (v_org_id, 'Backend Developer',    'Develops server-side logic, APIs, and database architecture.'),
    (v_org_id, 'Full Stack Developer', 'Works across the entire stack from frontend to backend and infrastructure.'),
    (v_org_id, 'DevOps Engineer',      'Manages CI/CD pipelines, cloud infrastructure, and deployment automation.'),
    (v_org_id, 'Project Manager',      'Coordinates cross-functional teams, manages timelines, and communicates with clients.'),
    (v_org_id, 'Data Analyst',         'Analyses data, builds dashboards, and derives actionable insights.'),
    (v_org_id, 'Content Strategist',   'Plans and oversees content creation, SEO, and brand messaging.'),
    (v_org_id, 'QA Engineer',          'Ensures product quality through manual and automated testing strategies.'),
    (v_org_id, 'Technical Lead',       'Guides architecture decisions, mentors engineers, and drives technical standards.');

  RETURN jsonb_build_object(
    'org_id', v_org_id,
    'org_name', v_name,
    'org_slug', v_slug,
    'employee_id', v_emp_id
  );
END;
$$;
