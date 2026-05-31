-- Focus skills: add is_focus flag to skills
ALTER TABLE skills ADD COLUMN is_focus BOOLEAN NOT NULL DEFAULT false;

-- Add description column for skill level detail
ALTER TABLE skills ADD COLUMN description TEXT;

-- Manager assessments: hidden until published
ALTER TABLE assessments ADD COLUMN is_published BOOLEAN NOT NULL DEFAULT false;
