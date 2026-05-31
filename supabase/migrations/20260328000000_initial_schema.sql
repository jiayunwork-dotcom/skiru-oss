-- Organizations
CREATE TABLE organizations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Employees
CREATE TABLE employees (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID REFERENCES organizations(id) ON DELETE CASCADE NOT NULL,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  role TEXT,
  team TEXT,
  avatar_color TEXT,
  hired_at DATE,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Profiles (maps auth.users → employees)
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  org_id UUID REFERENCES organizations(id),
  employee_id UUID REFERENCES employees(id)
);

-- Skill categories
CREATE TABLE skill_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID REFERENCES organizations(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  sort_order INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Skills
CREATE TABLE skills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID REFERENCES skill_categories(id) ON DELETE CASCADE NOT NULL,
  org_id UUID REFERENCES organizations(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  sort_order INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Assessments
CREATE TABLE assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id UUID REFERENCES employees(id) ON DELETE CASCADE NOT NULL,
  skill_id UUID REFERENCES skills(id) ON DELETE CASCADE NOT NULL,
  level INT CHECK (level BETWEEN 0 AND 4) NOT NULL,
  assessed_by UUID REFERENCES employees(id),
  assessment_type TEXT CHECK (assessment_type IN ('self', 'manager', 'peer')) NOT NULL,
  notes TEXT,
  assessed_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE (employee_id, skill_id, assessment_type)
);

-- Skill requirements (gap definitions)
CREATE TABLE skill_requirements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID REFERENCES organizations(id) ON DELETE CASCADE NOT NULL,
  skill_id UUID REFERENCES skills(id) ON DELETE CASCADE NOT NULL,
  team TEXT,
  required_count INT NOT NULL,
  min_level INT DEFAULT 3,
  priority TEXT CHECK (priority IN ('critical', 'high', 'medium', 'low')) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Activity log
CREATE TABLE activity_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID REFERENCES organizations(id) ON DELETE CASCADE NOT NULL,
  employee_id UUID REFERENCES employees(id) ON DELETE CASCADE NOT NULL,
  action TEXT CHECK (action IN ('level_up', 'certification', 'new_skill', 'assessment')) NOT NULL,
  skill_id UUID REFERENCES skills(id),
  old_level INT,
  new_level INT,
  metadata JSONB,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Computed view: employee skill coverage
CREATE VIEW employee_coverage AS
SELECT
  e.id AS employee_id,
  e.org_id,
  COALESCE(
    COUNT(CASE WHEN a.level >= 1 THEN 1 END)::FLOAT /
    NULLIF(COUNT(DISTINCT s.id), 0) * 100,
    0
  ) AS coverage_pct
FROM employees e
JOIN skills s ON s.org_id = e.org_id
LEFT JOIN assessments a ON a.employee_id = e.id AND a.skill_id = s.id
WHERE e.is_active = true
GROUP BY e.id, e.org_id;

-- Computed view: category strength across org
CREATE VIEW category_strength AS
SELECT
  sc.id AS category_id,
  sc.name,
  sc.org_id,
  COALESCE(AVG(COALESCE(a.level, 0)) / 4.0 * 100, 0) AS strength_pct
FROM skill_categories sc
JOIN skills s ON s.category_id = sc.id
JOIN employees e ON e.org_id = sc.org_id AND e.is_active = true
LEFT JOIN assessments a ON a.employee_id = e.id AND a.skill_id = s.id
GROUP BY sc.id, sc.name, sc.org_id;

-- Computed view: gap analysis
CREATE VIEW gap_analysis AS
SELECT
  sr.id AS requirement_id,
  s.name AS skill_name,
  sc.name AS category_name,
  sr.team,
  sr.required_count,
  sr.priority,
  sr.min_level,
  COUNT(CASE
    WHEN a.level >= sr.min_level
     AND e.is_active = true
     AND (sr.team IS NULL OR e.team = sr.team)
    THEN 1
  END) AS available_count
FROM skill_requirements sr
JOIN skills s ON s.id = sr.skill_id
JOIN skill_categories sc ON sc.id = s.category_id
LEFT JOIN assessments a ON a.skill_id = sr.skill_id
LEFT JOIN employees e ON e.id = a.employee_id
GROUP BY sr.id, s.name, sc.name, sr.team, sr.required_count, sr.priority, sr.min_level;

-- Enable RLS
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE skill_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE skill_requirements ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_log ENABLE ROW LEVEL SECURITY;

-- Helper function: get org_id for current user
CREATE OR REPLACE FUNCTION current_user_org_id()
RETURNS UUID LANGUAGE sql STABLE SECURITY DEFINER AS $$
  SELECT org_id FROM profiles WHERE id = auth.uid()
$$;

-- RLS policies: org isolation
CREATE POLICY "org_isolation" ON organizations
  FOR ALL USING (id = current_user_org_id());

CREATE POLICY "org_isolation" ON employees
  FOR ALL USING (org_id = current_user_org_id());

CREATE POLICY "org_isolation" ON profiles
  FOR ALL USING (id = auth.uid());

CREATE POLICY "org_isolation" ON skill_categories
  FOR ALL USING (org_id = current_user_org_id());

CREATE POLICY "org_isolation" ON skills
  FOR ALL USING (org_id = current_user_org_id());

CREATE POLICY "org_isolation" ON assessments
  FOR ALL USING (
    employee_id IN (SELECT id FROM employees WHERE org_id = current_user_org_id())
  );

CREATE POLICY "org_isolation" ON skill_requirements
  FOR ALL USING (org_id = current_user_org_id());

CREATE POLICY "org_isolation" ON activity_log
  FOR ALL USING (org_id = current_user_org_id());

-- Trigger: auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id) VALUES (NEW.id);
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();
