-- Fix: regular members should only see their own data, not all employees.
-- The old "managers_can_modify" FOR ALL policy on employees leaked SELECT access to everyone.

-- Employees: replace overly permissive ALL policy with granular ones
DROP POLICY IF EXISTS "managers_can_modify" ON employees;

CREATE POLICY "managers_can_insert" ON employees
  FOR INSERT WITH CHECK (
    org_id = current_user_org_id()
    AND (current_user_is_manager() OR current_user_is_org_admin())
  );

CREATE POLICY "managers_can_update" ON employees
  FOR UPDATE USING (
    org_id = current_user_org_id()
    AND (current_user_is_manager() OR current_user_is_org_admin() OR id = current_employee_id())
  );

CREATE POLICY "managers_can_delete" ON employees
  FOR DELETE USING (
    org_id = current_user_org_id()
    AND (current_user_is_manager() OR current_user_is_org_admin())
  );

-- Activity log: restrict to own activity for non-managers
DROP POLICY IF EXISTS "org_isolation" ON activity_log;

CREATE POLICY "activity_log_read" ON activity_log
  FOR SELECT USING (
    org_id = current_user_org_id()
    AND (current_user_is_manager() OR employee_id = current_employee_id())
  );

CREATE POLICY "activity_log_insert" ON activity_log
  FOR INSERT WITH CHECK (org_id = current_user_org_id());

-- Certificates: restrict to own certs for non-managers
DROP POLICY IF EXISTS "org_isolation" ON certificates;

CREATE POLICY "cert_read" ON certificates
  FOR SELECT USING (
    employee_id IN (SELECT id FROM employees WHERE org_id = current_user_org_id())
    AND (current_user_is_manager() OR employee_id = current_employee_id())
  );

CREATE POLICY "cert_write" ON certificates
  FOR INSERT WITH CHECK (
    employee_id IN (SELECT id FROM employees WHERE org_id = current_user_org_id())
    AND (current_user_is_manager() OR employee_id = current_employee_id())
  );

CREATE POLICY "cert_update" ON certificates
  FOR UPDATE USING (
    employee_id IN (SELECT id FROM employees WHERE org_id = current_user_org_id())
    AND (current_user_is_manager() OR employee_id = current_employee_id())
  );

CREATE POLICY "cert_delete" ON certificates
  FOR DELETE USING (
    employee_id IN (SELECT id FROM employees WHERE org_id = current_user_org_id())
    AND (current_user_is_manager() OR employee_id = current_employee_id())
  );
