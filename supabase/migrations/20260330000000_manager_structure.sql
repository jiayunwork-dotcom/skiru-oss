-- Teams table
CREATE TABLE teams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE teams ENABLE ROW LEVEL SECURITY;
CREATE POLICY "org_isolation" ON teams
  FOR ALL USING (org_id = current_user_org_id());

-- Add manager support to employees
ALTER TABLE employees ADD COLUMN manager_id UUID REFERENCES employees(id) ON DELETE SET NULL;
ALTER TABLE employees ADD COLUMN is_manager BOOLEAN DEFAULT false;
-- team_id links to the teams table (team text field kept for backwards compat)
ALTER TABLE employees ADD COLUMN team_id UUID REFERENCES teams(id) ON DELETE SET NULL;

-- Helper: get current user's employee_id
CREATE OR REPLACE FUNCTION current_employee_id()
RETURNS UUID LANGUAGE sql STABLE SECURITY DEFINER AS $$
  SELECT employee_id FROM profiles WHERE id = auth.uid()
$$;

-- Helper: check if current user is a manager
CREATE OR REPLACE FUNCTION current_user_is_manager()
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER AS $$
  SELECT COALESCE(
    (SELECT is_manager FROM employees WHERE id = current_employee_id()),
    false
  )
$$;

-- Update employee RLS: managers see all in org, employees see only themselves
DROP POLICY IF EXISTS "org_isolation" ON employees;

CREATE POLICY "managers_see_all" ON employees
  FOR SELECT USING (
    org_id = current_user_org_id()
    AND (
      current_user_is_manager()
      OR id = current_employee_id()
    )
  );

CREATE POLICY "managers_can_modify" ON employees
  FOR ALL USING (org_id = current_user_org_id())
  WITH CHECK (org_id = current_user_org_id());

-- Update assessment RLS: managers can assess their reports, employees can self-assess
DROP POLICY IF EXISTS "org_isolation" ON assessments;

CREATE POLICY "read_assessments" ON assessments
  FOR SELECT USING (
    employee_id IN (SELECT id FROM employees WHERE org_id = current_user_org_id())
    AND (
      current_user_is_manager()
      OR employee_id = current_employee_id()
    )
  );

CREATE POLICY "self_assess" ON assessments
  FOR INSERT WITH CHECK (
    employee_id = current_employee_id()
    AND assessment_type = 'self'
  );

CREATE POLICY "manager_assess" ON assessments
  FOR INSERT WITH CHECK (
    current_user_is_manager()
    AND assessment_type = 'manager'
    AND employee_id IN (
      SELECT id FROM employees WHERE manager_id = current_employee_id()
    )
  );

CREATE POLICY "update_assessments" ON assessments
  FOR UPDATE USING (
    (assessment_type = 'self' AND employee_id = current_employee_id())
    OR (assessment_type = 'manager' AND current_user_is_manager())
  );
