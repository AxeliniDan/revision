-- MIGRATION: Refactor Clinics to Multi-Tenant Tenants Table
-- DESCRIPTION: Renames table, restructures columns to split settings into branding/features, and upgrades constraints.

BEGIN;

-- 1. RENAME TABLE
-- This preserves all data and foreign key relationships (patients.clinic_id still points to this table)
ALTER TABLE clinics RENAME TO tenants;

-- 2. RENAME/ADD COLUMNS
ALTER TABLE tenants RENAME COLUMN search_code TO slug;

-- Add new config columns
ALTER TABLE tenants 
ADD COLUMN IF NOT EXISTS branding_config JSONB DEFAULT '{
    "primary_color": "#007BFF",
    "secondary_color": "#6C757D",
    "logo_url": null,
    "favicon_url": null,
    "app_title": "Mi Veterinaria"
}'::jsonb;

ALTER TABLE tenants 
ADD COLUMN IF NOT EXISTS features_config JSONB DEFAULT '{
    "module_inventory": true,
    "module_appointments": true,
    "module_patients": true,
    "max_users": 5
}'::jsonb;

ALTER TABLE tenants ADD COLUMN IF NOT EXISTS subscription_plan VARCHAR(50) DEFAULT 'basic';
ALTER TABLE tenants ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

-- 3. MIGRATE DATA (Extract from old 'settings' to new columns)
-- Mapping: settings->branding->primaryColor -> branding_config->primary_color
-- Mapping: settings->modules array -> features_config booleans

UPDATE tenants 
SET 
    branding_config = jsonb_build_object(
        'primary_color', COALESCE(settings->'branding'->>'primaryColor', '#007BFF'),
        'secondary_color', '#6C757D', -- Default
        'logo_url', settings->'branding'->>'logoUrl',
        'app_title', COALESCE(name, 'Mi Veterinaria')
    ),
    features_config = jsonb_build_object(
        'module_appointments', (settings->'modules')::jsonb @> '["appointments"]',
        'module_patients', (settings->'modules')::jsonb @> '["patients"]',
        'module_pos', (settings->'modules')::jsonb @> '["pos"]',
        'module_hospital', (settings->'modules')::jsonb @> '["hospital"]',
        'module_inventory', (settings->'modules')::jsonb @> '["inventory"]',
        'module_admin', (settings->'modules')::jsonb @> '["admin"]',
        'max_users', 5
    );

-- 4. CLEANUP
-- We keep 'settings' briefly if we want to reverse, but for this task we drop it to force usage of new cols.
ALTER TABLE tenants DROP COLUMN settings;

-- 5. INDICES
CREATE INDEX IF NOT EXISTS idx_tenants_slug ON tenants(slug);
CREATE INDEX IF NOT EXISTS idx_tenants_status ON tenants(subscription_status);

-- 6. UPDATE RLS POLICIES
-- Since we renamed the table, the policies attached to 'clinics' might prevent access if they reference 'clinics' name?
-- Actually, Postgres renames policies automatically attached to the table, but the DEFINITION (e.g. "VIEW own clinic") isn't automatically rewritten textually if strict string.
-- Let's just recreate them to be safe and use correct naming.

DROP POLICY IF EXISTS "View own clinic" ON tenants;
DROP POLICY IF EXISTS "Super Admins can update clinic settings" ON tenants;

CREATE POLICY "View own tenant" ON tenants
  FOR SELECT USING (id = get_my_clinic_id());

CREATE POLICY "Super Admins can update tenants" ON tenants
  FOR UPDATE
  USING (
    (select role from profiles where id = auth.uid()) = 'super_admin' OR
    (auth.jwt() ->> 'role' = 'super_admin') 
  )
  WITH CHECK (
    (select role from profiles where id = auth.uid()) = 'super_admin' OR
    (auth.jwt() ->> 'role' = 'super_admin')
  );

COMMIT;
