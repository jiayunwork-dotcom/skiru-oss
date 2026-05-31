-- Certificate tracking
CREATE TABLE certificates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  employee_id UUID NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  skill_id UUID REFERENCES skills(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  issuer TEXT NOT NULL,
  credential_id TEXT,
  issued_at DATE NOT NULL,
  expires_at DATE,
  status TEXT NOT NULL CHECK (status IN ('active', 'expiring_soon', 'expired', 'renewed')) DEFAULT 'active',
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE certificates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "org_isolation" ON certificates
  FOR ALL USING (org_id = current_user_org_id());

-- View: certificates with expiry status auto-computed
CREATE VIEW certificate_status AS
SELECT
  c.*,
  e.full_name AS employee_name,
  e.avatar_color,
  CASE
    WHEN c.expires_at IS NULL THEN 'active'
    WHEN c.expires_at < CURRENT_DATE THEN 'expired'
    WHEN c.expires_at < CURRENT_DATE + INTERVAL '30 days' THEN 'expiring_soon'
    ELSE 'active'
  END AS computed_status,
  CASE
    WHEN c.expires_at IS NOT NULL THEN c.expires_at - CURRENT_DATE
    ELSE NULL
  END AS days_until_expiry
FROM certificates c
JOIN employees e ON e.id = c.employee_id;
