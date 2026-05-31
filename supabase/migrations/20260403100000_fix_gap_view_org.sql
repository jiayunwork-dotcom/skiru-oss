-- Fix gap_analysis view to include org_id for proper filtering
DROP VIEW IF EXISTS gap_analysis;

CREATE VIEW gap_analysis AS
SELECT
  sr.id AS requirement_id,
  sr.org_id,
  s.name AS skill_name,
  sc.name AS category_name,
  sr.team,
  sr.required_count,
  sr.priority,
  sr.min_level,
  COUNT(
    CASE WHEN a.level >= sr.min_level THEN 1 END
  ) AS available_count
FROM skill_requirements sr
JOIN skills s ON s.id = sr.skill_id
JOIN skill_categories sc ON sc.id = s.category_id
LEFT JOIN employees e
  ON (sr.team IS NULL OR e.team = sr.team)
  AND e.is_active = true
LEFT JOIN assessments a
  ON a.employee_id = e.id
  AND a.skill_id = sr.skill_id
GROUP BY sr.id, sr.org_id, s.name, sc.name, sr.team, sr.required_count, sr.priority, sr.min_level;
