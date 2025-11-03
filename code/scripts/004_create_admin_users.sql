-- Create admin users table for authentication
CREATE TABLE IF NOT EXISTS admin_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;

-- Allow public to read admin users (for login validation)
CREATE POLICY "Allow public to read admin users"
ON admin_users FOR SELECT
TO public
USING (true);

-- Insert a default admin user (you should change this email to match your Supabase auth user)
-- Make sure to create this user in Supabase Auth first
INSERT INTO admin_users (email) VALUES ('admin@example.com')
ON CONFLICT (email) DO NOTHING;
