-- REACTIVATING 'Exóticos Dr. Strange'
-- Slug: exoticos
-- Sets status to 'active' to unlock the UI and allow testing the new Top Nav layout.

UPDATE tenants
SET subscription_status = 'active'
WHERE slug = 'exoticos';
