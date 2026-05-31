-- Add level column to roles (junior, intermediate, expert, manager)
ALTER TABLE roles ADD COLUMN level TEXT CHECK (level IN ('junior', 'intermediate', 'expert', 'manager'));
