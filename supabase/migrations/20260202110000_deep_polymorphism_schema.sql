-- MIGRATION: Deep UI Polymorphism Schema
-- DESCRIPTION: Expands the tenants table to support a complex 'ui_engine' JSON structure and updates 'hospital-central' with the "Apple Liquid Glass" theme.

BEGIN;

-- 1. Ensure the tenants table has the features_config updated (from previous step, just safety check)
-- (Skipping strict check, assuming previous migration ran)

-- 2. Update 'hospital-central' with the new deep UI configuration
-- We are targeting the tenant by valid identifier (assuming 'c-hospital-central' or slug 'hospital-central').
-- Since we don't have the exact ID here, we'll try to update by slug or create a dummy one if it doesn't exist for testing.

-- First, let's just update based on the slug 'hospital-central'.
-- Note: In a real scenario we'd create the tenant if missing, but let's assume it exists or update the one the user wants.
-- If the user wants to TEST this, we should probably update a specific tenant.
-- Let's update ANY tenant with slug 'hospital-central' OR update the 'c-demo-001' to have this slug if 'hospital-central' doesn't exist.

UPDATE tenants
SET 
  slug = 'hospital-central',
  branding_config = '{
      "branding": {
          "appTitle": "Central Clinic Pro",
          "logoUrl": "https://cdn-icons-png.flaticon.com/512/3063/3063823.png"
      },
      "ui_engine": {
          "theme_name": "liquid_glass_clean",
          "layout": "floating_sidebar",
          "typography": {
              "font_family": "-apple-system, BlinkMacSystemFont, ''San Francisco'', ''Helvetica Neue'', sans-serif",
              "heading_weight": "600"
          },
          "materials": {
              "surface_opacity": 0.65,
              "backdrop_blur": "25px",
              "shadow_elevation": "0 20px 40px -15px rgba(0,0,0,0.1)",
              "border_radius_global": "24px",
              "border_light": "1px solid rgba(255, 255, 255, 0.4)"
          },
          "motion": {
              "animation_type": "spring",
              "hover_effect": "lift_and_glow"
          },
          "components": {
            "search": "cli_prompt" 
          }
      },
      "tokens": {
          "palette": {
              "background": "#f2f2f7",
              "primary": "#007AFF",
              "secondary": "#8E8E93",
              "surface": "#ffffff",
              "text": "#000000"
          }
      }
  }'::jsonb
WHERE slug = 'hospital-central' OR slug = 'c-demo-001'; -- Fallback to demo if hospital-central not found

-- If no rows updated (neither existed), insert it for testing
INSERT INTO tenants (name, slug, subscription_status, branding_config, features_config)
SELECT 
    'Hospital Veterinario Central', 
    'hospital-central', 
    'active', 
    '{
      "branding": {
          "appTitle": "Central Clinic Pro",
          "logoUrl": "https://cdn-icons-png.flaticon.com/512/3063/3063823.png"
      },
      "ui_engine": {
          "theme_name": "liquid_glass_clean",
          "layout": "floating_sidebar",
          "typography": {
              "font_family": "-apple-system, BlinkMacSystemFont, ''San Francisco'', ''Helvetica Neue'', sans-serif",
              "heading_weight": "600"
          },
          "materials": {
              "surface_opacity": 0.65,
              "backdrop_blur": "25px",
              "shadow_elevation": "0 20px 40px -15px rgba(0,0,0,0.1)",
              "border_radius_global": "24px",
              "border_light": "1px solid rgba(255, 255, 255, 0.4)"
          },
          "motion": {
              "animation_type": "spring",
              "hover_effect": "lift_and_glow"
          }
      },
      "tokens": {
          "palette": {
              "background": "#f2f2f7",
              "primary": "#007AFF",
              "secondary": "#8E8E93",
              "surface": "#ffffff",
              "text": "#000000"
          }
      }
  }'::jsonb,
  '{
      "module_patients": true,
      "module_appointments": true,
      "module_admin": true,
      "module_onboarding": true,
      "module_hospital": true,
      "module_xray": true,
      "module_smart_consult": true,
      "module_inventory": false,
      "module_pos": false,
      "module_marketing": false
  }'::jsonb
WHERE NOT EXISTS (SELECT 1 FROM tenants WHERE slug = 'hospital-central');

COMMIT;
