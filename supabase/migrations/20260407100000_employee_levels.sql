-- Move level from roles to employees; add per-level role requirements

-- 1. Add level column to employees
ALTER TABLE employees ADD COLUMN level TEXT CHECK (level IN ('junior', 'intermediate', 'expert', 'manager'));

-- 2. Add level column to role_skill_requirements (default existing rows to role's level)
ALTER TABLE role_skill_requirements ADD COLUMN level TEXT NOT NULL DEFAULT 'intermediate'
  CHECK (level IN ('junior', 'intermediate', 'expert', 'manager'));

-- Migrate: set each requirement's level from its role's level
UPDATE role_skill_requirements rsr
SET level = COALESCE(r.level, 'intermediate')
FROM roles r
WHERE rsr.role_id = r.id;

-- 3. Drop old unique constraint and create new one including level
ALTER TABLE role_skill_requirements DROP CONSTRAINT IF EXISTS role_skill_requirements_role_id_skill_id_key;
ALTER TABLE role_skill_requirements ADD CONSTRAINT role_skill_requirements_role_id_skill_id_level_key
  UNIQUE (role_id, skill_id, level);

-- 4. Remove level from roles (now lives on employees)
ALTER TABLE roles DROP COLUMN IF EXISTS level;
