-- RPC function to create an organization, employee, and membership atomically.
-- Runs as SECURITY DEFINER to bypass RLS (user has no org yet).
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

  RETURN jsonb_build_object(
    'org_id', v_org_id,
    'org_name', v_name,
    'org_slug', v_slug,
    'employee_id', v_emp_id
  );
END;
$$;
