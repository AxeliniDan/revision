-- MIGRATION: Seed Demo Tenants for Multi-Label Architecture
-- DESCRIPTION: Inserts 3 specific tenants with distinct branding and feature flags as requested.

-- 1. Ensure table structure is compatible if it was already created by previous migration
-- We trust the table 'tenants' exists from the previous rename.

-- 2. CLÍNICA 1: "Hospital Veterinario Central" (La completa)
INSERT INTO tenants (name, slug, branding_config, features_config) 
VALUES (
    'Hospital Veterinario Central', 
    'hospital-central', 
    '{
        "branding": {
            "logoUrl": "https://img.icons8.com/color/96/veterinarian.png", 
            "appTitle": "HVC App"
        }, 
        "tokens": {
            "palette": {
                "primary": "#2563eb", 
                "secondary": "#1e40af"
            }
        }
     }'::jsonb, 
    '{
        "xray": true, 
        "inventory": true, 
        "whatsapp": true
     }'::jsonb
) 
ON CONFLICT (slug) DO UPDATE 
SET branding_config = EXCLUDED.branding_config, features_config = EXCLUDED.features_config;

-- 3. CLÍNICA 2: "PetCare Express" (La básica)
INSERT INTO tenants (name, slug, branding_config, features_config) 
VALUES (
    'PetCare Express', 
    'petcare', 
    '{
        "branding": {
            "logoUrl": "https://img.icons8.com/color/96/dog.png", 
            "appTitle": "PetCare"
        }, 
        "tokens": {
            "palette": {
                "primary": "#10b981", 
                "secondary": "#065f46"
            }
        }
     }'::jsonb, 
    '{
        "xray": false, 
        "inventory": false, 
        "whatsapp": false
     }'::jsonb
) 
ON CONFLICT (slug) DO UPDATE 
SET branding_config = EXCLUDED.branding_config, features_config = EXCLUDED.features_config;

-- 4. CLÍNICA 3: "Exóticos Dr. Strange" (La morosa)
INSERT INTO tenants (name, slug, branding_config, features_config, subscription_status) 
VALUES (
    'Exóticos Dr. Strange', 
    'exoticos', 
    '{
        "branding": {
            "logoUrl": "https://img.icons8.com/color/96/lizard.png", 
            "appTitle": "ExoticSoft"
        }, 
        "tokens": {
            "palette": {
                "primary": "#7c3aed", 
                "secondary": "#4c1d95"
            }
        }
     }'::jsonb, 
    '{
        "xray": true, 
        "inventory": true
     }'::jsonb, 
    'past_due'
) 
ON CONFLICT (slug) DO UPDATE 
SET branding_config = EXCLUDED.branding_config, subscription_status = EXCLUDED.subscription_status;
