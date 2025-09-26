-- Insert admin emails directly into kv_store table
INSERT INTO kv_store (key, value) 
VALUES ('admin_emails', '["admin@test.com"]'::jsonb)
ON CONFLICT (key) 
DO UPDATE SET 
  value = '["admin@test.com"]'::jsonb,
  updated_at = NOW();

-- Check if the data was inserted
SELECT * FROM kv_store WHERE key = 'admin_emails';