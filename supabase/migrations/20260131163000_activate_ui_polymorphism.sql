-- UPDATING 'Exóticos' to IMMERSIVE TERMINAL MODE (Polymorphism POC)
-- Slug: exoticos
-- Changes:
-- 1. Search -> CLI Prompt
-- 2. CSS Injection -> Skewed Cards, Green Borders, VT323 Font
-- 3. Layout -> immersive_terminal (Mapped to retro_terminal logic)

UPDATE tenants
SET branding_config = '{
  "branding": {
    "appTitle": "EXO_SYS_V1",
    "logoUrl": "https://img.icons8.com/nolan/96/console.png"
  },
  "ui_engine": {
    "layout_id": "retro_terminal", 
    "font_family": "VT323",
    "corner_style": "sharp",
    "density": "compact",
    "mode": "dark",
    "components": {
        "search": "cli_prompt",
        "navigation": "minimal"
    }
  },
  "custom_css": ".dashboard-card { border: 2px dashed #00ff41 !important; background: #000 !important; font-family: \"VT323\", monospace; transform: skewX(-2deg); box-shadow: 4px 4px 0px #008f11 !important; } .bg-white { background-color: #050505 !important; }",
  "tokens": {
    "palette": {
      "background": "#000000",
      "surface": "#0a0a0a",
      "primary": "#00ff41",
      "secondary": "#008f11",
      "text": "#00ff41"
    }
  }
}'::jsonb
WHERE slug = 'exoticos';

-- CLEAN 'Hospital Central' just in case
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
    "mode": "light",
     "components": {
        "search": "standard"
    }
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
