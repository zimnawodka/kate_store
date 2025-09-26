-- Sprawdź jaki email administratora dodałeś przez panel
-- Zastąp 'TWOJ_ADMIN_EMAIL@EXAMPLE.COM' rzeczywistym emailem

-- Dodaj administratora do bazy danych
INSERT INTO kv_store (key, value) 
VALUES ('admin_emails', '["admin@example.com", "TWOJ_ADMIN_EMAIL@EXAMPLE.COM"]'::jsonb)
ON CONFLICT (key) 
DO UPDATE SET 
  value = '["admin@example.com", "TWOJ_ADMIN_EMAIL@EXAMPLE.COM"]'::jsonb,
  updated_at = NOW();

-- Sprawdź czy dane zostały dodane
SELECT * FROM kv_store WHERE key = 'admin_emails';