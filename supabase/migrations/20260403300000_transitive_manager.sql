-- Recursive function: returns all employee IDs managed (directly or transitively) by a given manager
CREATE OR REPLACE FUNCTION get_all_subordinates(mgr_id UUID)
RETURNS SETOF UUID LANGUAGE sql STABLE SECURITY DEFINER AS $$
  WITH RECURSIVE subordinates AS (
    SELECT id FROM employees WHERE manager_id = mgr_id
    UNION
    SELECT e.id FROM employees e JOIN subordinates s ON e.manager_id = s.id
  )
  SELECT id FROM subordinates
$$;

-- Helper: check if current user is org admin/owner
CREATE OR REPLACE FUNCTION current_user_is_org_admin()
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER AS $$
  SELECT COALESCE(
    (SELECT org_role IN ('owner', 'admin') FROM profiles WHERE id = auth.uid()),
    false
  )
$$;

-- Update manager_assess: admins/owners can rate anyone, managers can rate subordinates
DROP POLICY IF EXISTS "manager_assess" ON assessments;
CREATE POLICY "manager_assess" ON assessments
  FOR INSERT WITH CHECK (
    current_user_is_manager()
    AND assessment_type = 'manager'
    AND (
      current_user_is_org_admin()
      OR employee_id IN (SELECT get_all_subordinates(current_employee_id()))
    )
  );
