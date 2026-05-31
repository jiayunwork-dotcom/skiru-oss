-- Fix security vulnerabilities in RLS policies

-- 1. CRITICAL: Remove open membership insert policy.
-- Users could join any org without an invite by directly inserting into org_memberships.
-- All membership creation now happens through SECURITY DEFINER RPCs (create_organization, accept_invite)
-- which bypass RLS entirely — no client-side INSERT policy needed.
DROP POLICY "create_own_membership" ON org_memberships;

-- 2. MEDIUM: Restrict invite management to admins/owners only.
-- Previously any org member could create/delete invites.
DROP POLICY "admin_invites" ON org_invites;

CREATE POLICY "admin_manage_invites" ON org_invites
  FOR ALL USING (
    org_id = current_user_org_id()
    AND EXISTS (
      SELECT 1 FROM org_memberships om
      WHERE om.user_id = auth.uid()
        AND om.org_id = org_invites.org_id
        AND om.role IN ('owner', 'admin')
    )
  );

-- Keep the read-only policy for invited users to see their own invites
-- (own_invites policy already exists and is correctly scoped)
