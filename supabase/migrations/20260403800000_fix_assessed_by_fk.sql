-- Fix 1: FKs without ON DELETE clause block employee deletion (leave/remove org)
-- assessed_by on assessments and employee_id on profiles both default to
-- RESTRICT, which prevents deleting an employee record.

ALTER TABLE assessments
  DROP CONSTRAINT assessments_assessed_by_fkey,
  ADD CONSTRAINT assessments_assessed_by_fkey
    FOREIGN KEY (assessed_by) REFERENCES employees(id) ON DELETE SET NULL;

ALTER TABLE profiles
  DROP CONSTRAINT profiles_employee_id_fkey,
  ADD CONSTRAINT profiles_employee_id_fkey
    FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE SET NULL;

-- Fix 2: employees SELECT policy missing org admin check.
-- Admins could INSERT employees (policy includes current_user_is_org_admin())
-- but the SELECT policy only allowed managers and self, so INSERT...RETURNING
-- failed with an RLS error for non-manager admins.

DROP POLICY IF EXISTS "managers_see_all" ON employees;
CREATE POLICY "managers_see_all" ON employees
  FOR SELECT USING (
    org_id = current_user_org_id()
    AND (
      current_user_is_manager()
      OR current_user_is_org_admin()
      OR id = current_employee_id()
    )
  );
