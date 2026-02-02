-- MIGRATION: Standardize Module Definitions
-- DESCRIPTION: Enforces a strict schema for features_config in the tenants table to match the new Frontend Interface.

BEGIN;

-- 1. Actualizar features_config para todos los tenants
-- Usamos '||' para fusionar. 
-- Primero definimos los Defaults (todos false excepto core).
-- Luego 'overlays' con la data existente para preservar configuraciones previas.
-- Tambíen migramos claves viejas (ej. 'xray' -> 'module_xray') si existen.

UPDATE tenants
SET features_config = 
  -- 1. Base Defaults
  jsonb_build_object(
      'module_patients', true,
      'module_appointments', true,
      'module_admin', true,
      'module_onboarding', true,
      
      'module_hospital', false,
      'module_xray', false,
      'module_smart_consult', false,
      
      'module_inventory', false,
      'module_pos', false,
      'module_marketing', false,
      
      'module_whatsapp', false,
      'module_translator', false,
      'module_legal', false
  )
  || 
  -- 2. Preserve existing matching keys
  features_config 
  ||
  -- 3. Migration logic for specific divergent keys (if necessary)
  -- If old 'xray' key existed and was true, ensure module_xray is true.
  CASE 
    WHEN (features_config->>'xray')::boolean IS TRUE THEN jsonb_build_object('module_xray', true)
    ELSE '{}'::jsonb
  END
  ||
  CASE 
    WHEN (features_config->>'whatsapp')::boolean IS TRUE THEN jsonb_build_object('module_whatsapp', true)
    ELSE '{}'::jsonb
  END;

-- 2. Limpieza (Opcional): Remover claves viejas que ya no sirven
-- Esto es más complejo en JSONB puro sin reescribir todo el objeto, 
-- pero al reconstruir arriba, si el objeto features_config original tenía llaves basura, 
-- el paso 2 (features_config || ...) las mantuvo.
-- Para limpiar estrictamente, deberíamos construir explícitamente solo lo que queremos.
-- Vamos a hacer una limpieza estricta para garantizar que el JSON solo tenga lo que definimos.

UPDATE tenants
SET features_config = jsonb_build_object(
    'module_patients', COALESCE((features_config->>'module_patients')::boolean, true),
    'module_appointments', COALESCE((features_config->>'module_appointments')::boolean, true),
    'module_admin', COALESCE((features_config->>'module_admin')::boolean, true),
    'module_onboarding', COALESCE((features_config->>'module_onboarding')::boolean, true),

    'module_hospital', COALESCE((features_config->>'module_hospital')::boolean, false),
    'module_xray', COALESCE((features_config->>'module_xray')::boolean, (features_config->>'xray')::boolean, false),
    'module_smart_consult', COALESCE((features_config->>'module_smart_consult')::boolean, false),

    'module_inventory', COALESCE((features_config->>'module_inventory')::boolean, (features_config->>'inventory')::boolean, false),
    'module_pos', COALESCE((features_config->>'module_pos')::boolean, false),
    'module_marketing', COALESCE((features_config->>'module_marketing')::boolean, false),

    'module_whatsapp', COALESCE((features_config->>'module_whatsapp')::boolean, (features_config->>'whatsapp')::boolean, false),
    'module_translator', COALESCE((features_config->>'module_translator')::boolean, false),
    'module_legal', COALESCE((features_config->>'module_legal')::boolean, false)
);

COMMIT;
