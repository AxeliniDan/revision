-- UPDATING 'Exóticos Dr. Strange' with Aggressive Redesign
-- Slug: exoticos
-- Changes: 
-- 1. Layout Mode: 'top_nav' (Navbar superior, sin sidebar)
-- 2. Corner Style: 'sharp' (Bordes cuadrados, radius 0)
-- 3. Font Family: 'monospace' (Estilo técnico/hacker)
-- 4. Colors: Neon Purple (#d946ef) + Black Theme

UPDATE tenants
SET branding_config = '{
    "branding": {
        "logoUrl": "https://img.icons8.com/nolan/96/lizard.png", 
        "appTitle": "ExoticSoft 2.0"
    }, 
    "tokens": {
        "palette": {
            "primary": "#d946ef", 
            "secondary": "#4c1d95"
        }
    },
    "layout": {
        "mode": "top_nav",
        "corner_style": "sharp",
        "font_family": "monospace"
    }
}'::jsonb
WHERE slug = 'exoticos';

-- OPTIONAL: Resetting others to defaults to ensure contrast
UPDATE tenants
SET branding_config = jsonb_set(branding_config, '{layout}', '{"mode": "sidebar", "corner_style": "rounded", "font_family": "sans-serif"}')
WHERE slug != 'exoticos';
