-- Restructure: Skills → Skill Sets → Roles
-- - Rename skill_categories → skill_sets
-- - Rename category_id → skill_set_id in skills
-- - Replace role_skill_requirements (role↔skill) with role_skill_sets (role↔skill_set)
-- - Update views

-- 1. Rename skill_categories → skill_sets
ALTER TABLE skill_categories RENAME TO skill_sets;

-- 2. Rename category_id → skill_set_id in skills
ALTER TABLE skills RENAME COLUMN category_id TO skill_set_id;

-- 3. Drop role_skill_requirements
DROP TABLE IF EXISTS role_skill_requirements;

-- 4. Remove level from employees (no longer needed for role fit)
-- Keep the column but it becomes purely informational

-- 5. Create role_skill_sets (roles reference skill sets, not individual skills)
CREATE TABLE role_skill_sets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  role_id uuid NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
  skill_set_id uuid NOT NULL REFERENCES skill_sets(id) ON DELETE CASCADE,
  priority text NOT NULL DEFAULT 'medium' CHECK (priority IN ('critical', 'high', 'medium', 'low')),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(role_id, skill_set_id)
);

ALTER TABLE role_skill_sets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Org members can view role skill sets"
  ON role_skill_sets FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM roles r
      JOIN profiles p ON p.org_id = r.org_id
      WHERE r.id = role_skill_sets.role_id AND p.id = auth.uid()
    )
  );

CREATE POLICY "Admins can manage role skill sets"
  ON role_skill_sets FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM roles r
      JOIN profiles p ON p.org_id = r.org_id
      WHERE r.id = role_skill_sets.role_id
        AND p.id = auth.uid()
        AND p.org_role IN ('owner', 'admin')
    )
  );

-- 6. Recreate category_strength as skill_set_strength
DROP VIEW IF EXISTS category_strength;

CREATE VIEW skill_set_strength AS
SELECT
  ss.id AS skill_set_id,
  ss.name,
  ss.org_id,
  COALESCE(AVG(COALESCE(a.level, 0)) / 4.0 * 100, 0) AS strength_pct
FROM skill_sets ss
JOIN skills s ON s.skill_set_id = ss.id
JOIN employees e ON e.org_id = ss.org_id AND e.is_active = true
LEFT JOIN assessments a ON a.employee_id = e.id AND a.skill_id = s.id
GROUP BY ss.id, ss.name, ss.org_id;

-- 7. Recreate gap_analysis view with updated column names
DROP VIEW IF EXISTS gap_analysis;

CREATE VIEW gap_analysis AS
SELECT
  sr.id AS requirement_id,
  sr.org_id,
  s.name AS skill_name,
  ss.name AS skill_set_name,
  sr.team,
  sr.required_count,
  sr.priority,
  sr.min_level,
  COUNT(
    CASE WHEN a.level >= sr.min_level THEN 1 END
  ) AS available_count
FROM skill_requirements sr
JOIN skills s ON s.id = sr.skill_id
JOIN skill_sets ss ON ss.id = s.skill_set_id
LEFT JOIN employees e
  ON (sr.team IS NULL OR e.team = sr.team)
  AND e.is_active = true
LEFT JOIN assessments a
  ON a.employee_id = e.id
  AND a.skill_id = sr.skill_id
GROUP BY sr.id, sr.org_id, s.name, ss.name, sr.team, sr.required_count, sr.priority, sr.min_level;

-- 8. Seed default role_skill_sets for existing roles
-- Map existing roles to skill sets based on common patterns
DO $$
DECLARE
  r RECORD;
  ss RECORD;
BEGIN
  -- For each role, assign relevant skill sets based on role name keywords
  FOR r IN SELECT id, org_id, name FROM roles LOOP
    FOR ss IN SELECT id, name FROM skill_sets WHERE org_id = r.org_id LOOP
      -- Frontend roles get Frontend + General
      IF (r.name ILIKE '%frontend%' OR r.name ILIKE '%full stack%' OR r.name ILIKE '%ux%' OR r.name ILIKE '%ui%')
         AND (ss.name ILIKE '%frontend%' OR ss.name ILIKE '%general%' OR ss.name ILIKE '%design%') THEN
        INSERT INTO role_skill_sets (role_id, skill_set_id, priority)
        VALUES (r.id, ss.id, CASE WHEN ss.name ILIKE '%general%' THEN 'medium' ELSE 'critical' END)
        ON CONFLICT DO NOTHING;
      END IF;

      -- Backend roles get Backend + General
      IF (r.name ILIKE '%backend%' OR r.name ILIKE '%full stack%')
         AND (ss.name ILIKE '%backend%' OR ss.name ILIKE '%general%') THEN
        INSERT INTO role_skill_sets (role_id, skill_set_id, priority)
        VALUES (r.id, ss.id, CASE WHEN ss.name ILIKE '%general%' THEN 'medium' ELSE 'critical' END)
        ON CONFLICT DO NOTHING;
      END IF;

      -- DevOps roles
      IF (r.name ILIKE '%devops%' OR r.name ILIKE '%infrastructure%')
         AND (ss.name ILIKE '%devops%' OR ss.name ILIKE '%general%') THEN
        INSERT INTO role_skill_sets (role_id, skill_set_id, priority)
        VALUES (r.id, ss.id, CASE WHEN ss.name ILIKE '%general%' THEN 'medium' ELSE 'critical' END)
        ON CONFLICT DO NOTHING;
      END IF;

      -- Data roles
      IF (r.name ILIKE '%data%' OR r.name ILIKE '%analyst%')
         AND (ss.name ILIKE '%data%' OR ss.name ILIKE '%general%') THEN
        INSERT INTO role_skill_sets (role_id, skill_set_id, priority)
        VALUES (r.id, ss.id, CASE WHEN ss.name ILIKE '%general%' THEN 'medium' ELSE 'critical' END)
        ON CONFLICT DO NOTHING;
      END IF;

      -- Manager/Lead roles get General + Project Management
      IF (r.name ILIKE '%manager%' OR r.name ILIKE '%lead%')
         AND (ss.name ILIKE '%general%' OR ss.name ILIKE '%project%') THEN
        INSERT INTO role_skill_sets (role_id, skill_set_id, priority)
        VALUES (r.id, ss.id, 'critical')
        ON CONFLICT DO NOTHING;
      END IF;

      -- QA roles
      IF (r.name ILIKE '%qa%' OR r.name ILIKE '%quality%' OR r.name ILIKE '%test%')
         AND (ss.name ILIKE '%general%' OR ss.name ILIKE '%backend%' OR ss.name ILIKE '%frontend%') THEN
        INSERT INTO role_skill_sets (role_id, skill_set_id, priority)
        VALUES (r.id, ss.id, CASE WHEN ss.name ILIKE '%general%' THEN 'high' ELSE 'medium' END)
        ON CONFLICT DO NOTHING;
      END IF;

      -- Content/Marketing roles
      IF (r.name ILIKE '%content%' OR r.name ILIKE '%marketing%')
         AND (ss.name ILIKE '%marketing%' OR ss.name ILIKE '%general%') THEN
        INSERT INTO role_skill_sets (role_id, skill_set_id, priority)
        VALUES (r.id, ss.id, CASE WHEN ss.name ILIKE '%general%' THEN 'medium' ELSE 'critical' END)
        ON CONFLICT DO NOTHING;
      END IF;
    END LOOP;
  END LOOP;
END $$;
