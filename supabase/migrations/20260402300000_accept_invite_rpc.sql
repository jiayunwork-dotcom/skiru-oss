-- RPC function to accept an org invite atomically.
-- Runs as SECURITY DEFINER to bypass RLS (user may have no org yet).
CREATE OR REPLACE FUNCTION accept_invite(
  p_invite_id UUID,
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
  v_invite RECORD;
  v_emp_id UUID;
  v_has_org BOOLEAN;
BEGIN
  -- Get current user
  v_user_id := auth.uid();
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  SELECT email INTO v_user_email FROM auth.users WHERE id = v_user_id;

  -- Find the invite
  SELECT * INTO v_invite
  FROM org_invites
  WHERE id = p_invite_id
    AND email = v_user_email
    AND accepted_at IS NULL;

  IF v_invite IS NULL THEN
    RAISE EXCEPTION 'Invite not found or already accepted';
  END IF;

  -- Check not expired
  IF v_invite.expires_at < now() THEN
    RAISE EXCEPTION 'Invite has expired';
  END IF;

  -- Check not already a member
  IF EXISTS (SELECT 1 FROM org_memberships WHERE user_id = v_user_id AND org_id = v_invite.org_id) THEN
    RAISE EXCEPTION 'Already a member of this organization';
  END IF;

  -- Create employee record
  INSERT INTO employees (org_id, email, full_name, hired_at)
  VALUES (
    v_invite.org_id,
    v_user_email,
    COALESCE(NULLIF(TRIM(p_full_name), ''), SPLIT_PART(v_user_email, '@', 1)),
    CURRENT_DATE
  )
  RETURNING id INTO v_emp_id;

  -- Create membership
  INSERT INTO org_memberships (user_id, org_id, role, employee_id)
  VALUES (v_user_id, v_invite.org_id, v_invite.role, v_emp_id);

  -- If user has no current org, set this one
  SELECT (org_id IS NOT NULL) INTO v_has_org FROM profiles WHERE id = v_user_id;

  IF NOT v_has_org THEN
    UPDATE profiles
    SET org_id = v_invite.org_id, employee_id = v_emp_id, org_role = v_invite.role
    WHERE id = v_user_id;
  END IF;

  -- Mark invite as accepted
  UPDATE org_invites SET accepted_at = now() WHERE id = p_invite_id;

  RETURN jsonb_build_object(
    'org_id', v_invite.org_id,
    'employee_id', v_emp_id,
    'role', v_invite.role
  );
END;
$$;

-- Allow unauthenticated-org users to read their own invites with org name
-- (the existing own_invites policy allows SELECT, but we need the org join to work)
CREATE OR REPLACE FUNCTION get_my_invites()
RETURNS TABLE (
  id UUID,
  org_id UUID,
  org_name TEXT,
  role TEXT,
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT
    i.id,
    i.org_id,
    o.name AS org_name,
    i.role,
    i.expires_at,
    i.created_at
  FROM org_invites i
  JOIN organizations o ON o.id = i.org_id
  WHERE i.email = (SELECT email FROM auth.users WHERE auth.users.id = auth.uid())
    AND i.accepted_at IS NULL
    AND i.expires_at > now();
END;
$$;
