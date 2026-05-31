-- RPC: Leave an organization (self-service)
CREATE OR REPLACE FUNCTION leave_organization(p_org_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID;
  v_membership RECORD;
  v_owner_count INT;
BEGIN
  v_user_id := auth.uid();
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  -- Find membership
  SELECT * INTO v_membership
  FROM org_memberships
  WHERE user_id = v_user_id AND org_id = p_org_id;

  IF v_membership IS NULL THEN
    RAISE EXCEPTION 'Not a member of this organization';
  END IF;

  -- Prevent last owner from leaving
  IF v_membership.role = 'owner' THEN
    SELECT COUNT(*) INTO v_owner_count
    FROM org_memberships
    WHERE org_id = p_org_id AND role = 'owner';

    IF v_owner_count <= 1 THEN
      RAISE EXCEPTION 'Cannot leave: you are the only owner. Transfer ownership first.';
    END IF;
  END IF;

  -- Delete employee record (cascades assessments, activity_log, certificates)
  IF v_membership.employee_id IS NOT NULL THEN
    DELETE FROM employees WHERE id = v_membership.employee_id;
  END IF;

  -- Delete membership
  DELETE FROM org_memberships WHERE id = v_membership.id;

  -- If this was the user's active org, clear profile
  UPDATE profiles
  SET org_id = NULL, employee_id = NULL, org_role = NULL
  WHERE id = v_user_id AND org_id = p_org_id;

  RETURN jsonb_build_object('success', true, 'org_id', p_org_id);
END;
$$;

-- RPC: Remove a member from an organization (admin/owner only)
CREATE OR REPLACE FUNCTION remove_org_member(p_org_id UUID, p_user_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_caller_id UUID;
  v_caller_role TEXT;
  v_target RECORD;
BEGIN
  v_caller_id := auth.uid();
  IF v_caller_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  -- Can't remove yourself (use leave_organization instead)
  IF v_caller_id = p_user_id THEN
    RAISE EXCEPTION 'Use leave_organization to remove yourself';
  END IF;

  -- Check caller is admin/owner
  SELECT role INTO v_caller_role
  FROM org_memberships
  WHERE user_id = v_caller_id AND org_id = p_org_id;

  IF v_caller_role IS NULL OR v_caller_role NOT IN ('owner', 'admin') THEN
    RAISE EXCEPTION 'Only admins and owners can remove members';
  END IF;

  -- Find target membership
  SELECT * INTO v_target
  FROM org_memberships
  WHERE user_id = p_user_id AND org_id = p_org_id;

  IF v_target IS NULL THEN
    RAISE EXCEPTION 'User is not a member of this organization';
  END IF;

  -- Admins cannot remove owners
  IF v_target.role = 'owner' AND v_caller_role = 'admin' THEN
    RAISE EXCEPTION 'Admins cannot remove owners';
  END IF;

  -- Delete employee record
  IF v_target.employee_id IS NOT NULL THEN
    DELETE FROM employees WHERE id = v_target.employee_id;
  END IF;

  -- Delete membership
  DELETE FROM org_memberships WHERE id = v_target.id;

  -- Clear target's profile if this was their active org
  UPDATE profiles
  SET org_id = NULL, employee_id = NULL, org_role = NULL
  WHERE id = p_user_id AND org_id = p_org_id;

  RETURN jsonb_build_object('success', true, 'removed_user_id', p_user_id);
END;
$$;
