-- Demo data tracking for clean load/removal

-- Manifest: tracks every demo record for clean removal
CREATE TABLE demo_data_manifest (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  table_name TEXT NOT NULL,
  record_id UUID NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE demo_data_manifest ENABLE ROW LEVEL SECURITY;

CREATE POLICY "org_isolation" ON demo_data_manifest
  FOR ALL USING (org_id = current_user_org_id());

-- Flag on org to prevent double-loading
ALTER TABLE organizations ADD COLUMN has_demo_data BOOLEAN DEFAULT false;
