-- Make email optional on org_invites (invite codes work without a specific recipient)
ALTER TABLE org_invites ALTER COLUMN email DROP NOT NULL;
ALTER TABLE org_invites DROP CONSTRAINT IF EXISTS org_invites_org_id_email_key;

-- Drop old policies
DROP POLICY IF EXISTS "own_invites" ON org_invites;
DROP POLICY IF EXISTS "admin_manage_invites" ON org_invites;

-- Anyone with the invite ID can read it (the UUID is the secret)
CREATE POLICY "read_invite_by_id" ON org_invites
  FOR SELECT USING (true);

-- Admins/owners can create invites
CREATE POLICY "admin_insert_invites" ON org_invites
  FOR INSERT WITH CHECK (
    org_id = current_user_org_id()
    AND EXISTS (
      SELECT 1 FROM org_memberships om
      WHERE om.user_id = auth.uid()
        AND om.org_id = org_invites.org_id
        AND om.role IN ('owner', 'admin')
    )
  );

-- Admins/owners can read their org's invites
CREATE POLICY "admin_read_invites" ON org_invites
  FOR SELECT USING (
    org_id = current_user_org_id()
    AND EXISTS (
      SELECT 1 FROM org_memberships om
      WHERE om.user_id = auth.uid()
        AND om.org_id = org_invites.org_id
        AND om.role IN ('owner', 'admin')
    )
  );

-- Admins/owners can delete invites
CREATE POLICY "admin_delete_invites" ON org_invites
  FOR DELETE USING (
    org_id = current_user_org_id()
    AND EXISTS (
      SELECT 1 FROM org_memberships om
      WHERE om.user_id = auth.uid()
        AND om.org_id = org_invites.org_id
        AND om.role IN ('owner', 'admin')
    )
  );

-- Update accept_invite to not require email matching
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
  v_user_id := auth.uid();
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  SELECT email INTO v_user_email FROM auth.users WHERE id = v_user_id;

  -- Find the invite (no email matching — anyone with the code can accept)
  SELECT * INTO v_invite
  FROM org_invites
  WHERE id = p_invite_id
    AND accepted_at IS NULL;

  IF v_invite IS NULL THEN
    RAISE EXCEPTION 'Invite not found or already accepted';
  END IF;

  IF v_invite.expires_at < now() THEN
    RAISE EXCEPTION 'Invite has expired';
  END IF;

  IF EXISTS (SELECT 1 FROM org_memberships WHERE user_id = v_user_id AND org_id = v_invite.org_id) THEN
    RAISE EXCEPTION 'Already a member of this organization';
  END IF;

  INSERT INTO employees (org_id, email, full_name, hired_at)
  VALUES (
    v_invite.org_id,
    v_user_email,
    COALESCE(NULLIF(TRIM(p_full_name), ''), SPLIT_PART(v_user_email, '@', 1)),
    CURRENT_DATE
  )
  RETURNING id INTO v_emp_id;

  INSERT INTO org_memberships (user_id, org_id, role, employee_id)
  VALUES (v_user_id, v_invite.org_id, v_invite.role, v_emp_id);

  SELECT (org_id IS NOT NULL) INTO v_has_org FROM profiles WHERE id = v_user_id;

  IF NOT v_has_org THEN
    UPDATE profiles
    SET org_id = v_invite.org_id, employee_id = v_emp_id, org_role = v_invite.role
    WHERE id = v_user_id;
  END IF;

  UPDATE org_invites SET accepted_at = now() WHERE id = p_invite_id;

  RETURN jsonb_build_object(
    'org_id', v_invite.org_id,
    'employee_id', v_emp_id,
    'role', v_invite.role
  );
END;
$$;

-- Update get_my_invites to work without email matching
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
  WHERE i.accepted_at IS NULL
    AND i.expires_at > now();
END;
$$;
