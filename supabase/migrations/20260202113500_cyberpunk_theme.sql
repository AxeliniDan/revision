-- Update Exóticos Dr. Strange to Cyberpunk Theme
UPDATE tenants
SET 
  slug = 'exoticos', -- Ensure slug is set
  branding_config = '{
      "branding": {
          "appTitle": "EXOTICOS_TERMINAL__ROOT",
          "logoUrl": null
      },
      "tokens": {
          "palette": {
              "primary": "#00ff00",
              "secondary": "#d946ef",
              "background": "#050505",
              "surface": "#000000",
              "text": "#00ff00",
              "input": "#00ff00",
              "border": "#00ff00",
              "ring": "#d946ef"
          }
      },
      "ui_engine": {
          "theme_name": "cyberpunk_terminal",
          "background_pattern": "matrix_grid",
          "field_style": "terminal_underline",
          "typography": {
              "font_family": "Space Mono, Consolas, monospace",
              "heading_weight": "bold"
          },
          "materials": {
              "surface_opacity": 0,
              "backdrop_blur": "0px",
              "shadow_elevation": "0 0 20px rgba(0, 255, 0, 0.2)",
              "border_radius_global": "0px",
              "border_light": "2px solid #00ff00"
          },
          "motion": {
              "animation_type": "linear",
              "hover_effect": "glow"
          }
      }
  }'::jsonb
WHERE slug = 'exoticos' OR name ILIKE '%Strange%';

-- Ensure tenant exists if update affected 0 rows (optional safety)
INSERT INTO tenants (name, slug, subscription_status, branding_config, features_config)
SELECT 
    'Exóticos Dr. Strange', 
    'exoticos', 
    'active', 
    '{
      "branding": {
          "appTitle": "EXOTICOS_TERMINAL__ROOT",
          "logoUrl": null
      },
      "tokens": {
          "palette": {
              "primary": "#00ff00",
              "secondary": "#d946ef",
              "background": "#050505",
              "surface": "#000000",
              "text": "#00ff00",
               "input": "#00ff00",
              "border": "#00ff00",
              "ring": "#d946ef"
          }
      },
      "ui_engine": {
          "theme_name": "cyberpunk_terminal",
          "background_pattern": "matrix_grid",
          "field_style": "terminal_underline",
          "typography": {
              "font_family": "Space Mono, Consolas, monospace",
              "heading_weight": "bold"
          },
          "materials": {
              "surface_opacity": 0,
              "backdrop_blur": "0px",
              "shadow_elevation": "0 0 20px rgba(0, 255, 0, 0.2)",
              "border_radius_global": "0px",
              "border_light": "2px solid #00ff00"
          },
          "motion": {
              "animation_type": "linear",
              "hover_effect": "glow"
          }
      }
    }'::jsonb,
    '{}'::jsonb
WHERE NOT EXISTS (SELECT 1 FROM tenants WHERE slug = 'exoticos');
