-- Function to auto-join an org by email domain.
-- Called during registration/login to check if user's email domain matches any org's allowed_domains.
CREATE OR REPLACE FUNCTION auto_join_by_domain(p_full_name TEXT DEFAULT '')
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID;
  v_user_email TEXT;
  v_domain TEXT;
  v_org RECORD;
  v_emp_id UUID;
  v_has_org BOOLEAN;
BEGIN
  v_user_id := auth.uid();
  IF v_user_id IS NULL THEN
    RETURN jsonb_build_object('joined', false, 'reason', 'not_authenticated');
  END IF;

  SELECT email INTO v_user_email FROM auth.users WHERE id = v_user_id;
  v_domain := LOWER(SPLIT_PART(v_user_email, '@', 2));

  -- Check if user already belongs to an org
  SELECT (org_id IS NOT NULL) INTO v_has_org FROM profiles WHERE id = v_user_id;
  IF v_has_org THEN
    RETURN jsonb_build_object('joined', false, 'reason', 'already_in_org');
  END IF;

  -- Find an org with this domain in allowed_domains
  SELECT * INTO v_org
  FROM organizations
  WHERE settings->'allowed_domains' ? v_domain
  LIMIT 1;

  IF v_org IS NULL THEN
    RETURN jsonb_build_object('joined', false, 'reason', 'no_matching_org');
  END IF;

  -- Check not already a member
  IF EXISTS (SELECT 1 FROM org_memberships WHERE user_id = v_user_id AND org_id = v_org.id) THEN
    RETURN jsonb_build_object('joined', false, 'reason', 'already_member');
  END IF;

  -- Create employee record
  INSERT INTO employees (org_id, email, full_name, hired_at)
  VALUES (
    v_org.id,
    v_user_email,
    COALESCE(NULLIF(TRIM(p_full_name), ''), SPLIT_PART(v_user_email, '@', 1)),
    CURRENT_DATE
  )
  RETURNING id INTO v_emp_id;

  -- Create membership as member
  INSERT INTO org_memberships (user_id, org_id, role, employee_id)
  VALUES (v_user_id, v_org.id, 'member', v_emp_id);

  -- Set as current org
  UPDATE profiles
  SET org_id = v_org.id, employee_id = v_emp_id, org_role = 'member'
  WHERE id = v_user_id;

  RETURN jsonb_build_object(
    'joined', true,
    'org_id', v_org.id,
    'org_name', v_org.name,
    'employee_id', v_emp_id
  );
END;
$$;
