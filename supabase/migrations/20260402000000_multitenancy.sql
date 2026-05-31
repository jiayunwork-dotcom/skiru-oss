-- Multi-tenancy: org memberships, invites, and org settings
-- Enables multi-org support, user invitations, and org switching.

-- 1. Add org role to profiles
ALTER TABLE profiles ADD COLUMN org_role TEXT
  CHECK (org_role IN ('owner', 'admin', 'member')) DEFAULT 'member';

-- 2. Org memberships (supports multi-org per user)
CREATE TABLE org_memberships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  role TEXT CHECK (role IN ('owner', 'admin', 'member')) DEFAULT 'member',
  employee_id UUID REFERENCES employees(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE (user_id, org_id)
);

ALTER TABLE org_memberships ENABLE ROW LEVEL SECURITY;

-- Users can see their own memberships
CREATE POLICY "own_memberships" ON org_memberships
  FOR SELECT USING (user_id = auth.uid());

-- Users can insert membership for themselves (org creation / invite acceptance)
CREATE POLICY "create_own_membership" ON org_memberships
  FOR INSERT WITH CHECK (user_id = auth.uid());

-- Org owners/admins can manage all memberships in their org
CREATE POLICY "admin_manage_memberships" ON org_memberships
  FOR UPDATE USING (
    org_id = current_user_org_id()
    AND EXISTS (
      SELECT 1 FROM org_memberships om
      WHERE om.user_id = auth.uid()
        AND om.org_id = org_memberships.org_id
        AND om.role IN ('owner', 'admin')
    )
  );

CREATE POLICY "admin_delete_memberships" ON org_memberships
  FOR DELETE USING (
    org_id = current_user_org_id()
    AND EXISTS (
      SELECT 1 FROM org_memberships om
      WHERE om.user_id = auth.uid()
        AND om.org_id = org_memberships.org_id
        AND om.role IN ('owner', 'admin')
    )
  );

-- 3. Org invites
CREATE TABLE org_invites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  role TEXT CHECK (role IN ('admin', 'member')) DEFAULT 'member',
  invited_by UUID REFERENCES auth.users(id),
  accepted_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ DEFAULT now() + interval '7 days',
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE (org_id, email)
);

ALTER TABLE org_invites ENABLE ROW LEVEL SECURITY;

-- Org admins/owners can manage invites for their org
CREATE POLICY "admin_invites" ON org_invites
  FOR ALL USING (org_id = current_user_org_id());

-- Invited users can see their own pending invites
CREATE POLICY "own_invites" ON org_invites
  FOR SELECT USING (
    email = (SELECT email FROM auth.users WHERE id = auth.uid())
  );

-- 4. Fix employees.email: global unique → per-org unique
ALTER TABLE employees DROP CONSTRAINT employees_email_key;
ALTER TABLE employees ADD CONSTRAINT employees_email_org_unique UNIQUE (org_id, email);

-- 5. Org settings columns
ALTER TABLE organizations ADD COLUMN logo_url TEXT;
ALTER TABLE organizations ADD COLUMN settings JSONB DEFAULT '{}';
