-- supabase/migrations/20260329000000_roles.sql

-- Roles table
CREATE TABLE roles (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id      UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  name        TEXT NOT NULL,
  description TEXT,
  created_at  TIMESTAMPTZ DEFAULT now()
);

-- Role ↔ Skill requirements (many-to-many; multiple roles can share the same skill)
CREATE TABLE role_skill_requirements (
  id        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  role_id   UUID NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
  skill_id  UUID NOT NULL REFERENCES skills(id) ON DELETE CASCADE,
  min_level INT  NOT NULL CHECK (min_level BETWEEN 1 AND 4),
  priority  TEXT NOT NULL CHECK (priority IN ('critical', 'high', 'medium', 'low')),
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE (role_id, skill_id)
);

-- Link employees to a role (nullable — existing employees are unaffected)
ALTER TABLE employees ADD COLUMN role_id UUID REFERENCES roles(id) ON DELETE SET NULL;

-- Enable RLS
ALTER TABLE roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE role_skill_requirements ENABLE ROW LEVEL SECURITY;

-- RLS: org isolation (same pattern as existing tables)
CREATE POLICY "org_isolation" ON roles
  FOR ALL USING (org_id = current_user_org_id());

CREATE POLICY "org_isolation" ON role_skill_requirements
  FOR ALL USING (
    role_id IN (SELECT id FROM roles WHERE org_id = current_user_org_id())
  );
