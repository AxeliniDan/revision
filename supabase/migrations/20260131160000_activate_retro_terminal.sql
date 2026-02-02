-- UPDATING 'Exóticos Dr. Strange' to RETRO TERMINAL MODE
-- Slug: exoticos
-- Layout: retro_terminal (Top Nav + No Shadows)
-- Font: JetBrains Mono
-- Radius: 0px (sharp)
-- Colors: Matrix Green + Black Background

UPDATE tenants
SET branding_config = '{
  "branding": {
    "appTitle": "EXO_SYS_V1",
    "logoUrl": "https://img.icons8.com/nolan/96/console.png"
  },
  "ui_engine": {
    "layout_id": "retro_terminal",
    "font_family": "JetBrains Mono",
    "corner_style": "sharp",
    "density": "compact",
    "mode": "dark"
  },
  "tokens": {
    "palette": {
      "background": "#0d0d0d",
      "surface": "#1a1a1a",
      "primary": "#00ff41",
      "secondary": "#008f11",
      "text": "#00ff41"
    }
  }
}'::jsonb
WHERE slug = 'exoticos';

-- OPTIONAL: Ensure Hospital Central is standard
UPDATE tenants
SET branding_config = '{
  "branding": {
    "appTitle": "Hospital Central",
    "logoUrl": "https://img.icons8.com/color/96/veterinarian.png"
  },
  "ui_engine": {
    "layout_id": "modern_sidebar",
    "font_family": "Inter",
    "corner_style": "rounded",
    "density": "comfy",
    "mode": "light"
  },
  "tokens": {
    "palette": {
      "background": "#f8fafc",
      "surface": "#ffffff",
      "primary": "#2563eb",
      "secondary": "#64748b",
      "text": "#0f172a"
    }
  }
}'::jsonb
WHERE slug = 'hospital-central';
