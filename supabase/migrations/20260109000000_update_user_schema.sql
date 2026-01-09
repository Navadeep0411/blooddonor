-- SAFE MIGRATION: This will work whether you have the old schema or not

-- STEP 1: Only drop the 'donors' table if it exists
DO $$ 
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'donors') THEN
        DROP TABLE donors CASCADE;
    END IF;
END $$;

-- STEP 2: Drop old policies only if they exist (using DO block for safety)
DO $$ 
BEGIN
    IF EXISTS (SELECT FROM pg_policies WHERE schemaname = 'public' AND tablename = 'profiles' AND policyname = 'Users can view their own profile') THEN
        DROP POLICY "Users can view their own profile" ON profiles;
    END IF;
    IF EXISTS (SELECT FROM pg_policies WHERE schemaname = 'public' AND tablename = 'profiles' AND policyname = 'Users can insert their own profile') THEN
        DROP POLICY "Users can insert their own profile" ON profiles;
    END IF;
    IF EXISTS (SELECT FROM pg_policies WHERE schemaname = 'public' AND tablename = 'profiles' AND policyname = 'Users can update their own profile') THEN
        DROP POLICY "Users can update their own profile" ON profiles;
    END IF;
END $$;

-- STEP 3: Remove the old 'role' column if it exists
DO $$ 
BEGIN
    IF EXISTS (SELECT FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'role') THEN
        ALTER TABLE profiles DROP COLUMN role;
    END IF;
END $$;

-- STEP 4: Add new columns if they don't exist
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'full_name') THEN
        ALTER TABLE profiles ADD COLUMN full_name TEXT;
    END IF;
    
    IF NOT EXISTS (SELECT FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'phone') THEN
        ALTER TABLE profiles ADD COLUMN phone TEXT;
    END IF;
    
    IF NOT EXISTS (SELECT FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'blood_group') THEN
        ALTER TABLE profiles ADD COLUMN blood_group TEXT;
    END IF;
    
    IF NOT EXISTS (SELECT FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'is_available_to_donate') THEN
        ALTER TABLE profiles ADD COLUMN is_available_to_donate BOOLEAN DEFAULT FALSE;
    END IF;
END $$;

-- STEP 5: Update any existing rows that have NULL values
UPDATE profiles 
SET full_name = COALESCE(full_name, 'Default User'),
    phone = COALESCE(phone, '+910000000000'),
    blood_group = COALESCE(blood_group, 'O+'),
    is_available_to_donate = COALESCE(is_available_to_donate, FALSE)
WHERE full_name IS NULL OR phone IS NULL OR blood_group IS NULL OR is_available_to_donate IS NULL;

-- STEP 6: Set columns to NOT NULL (only if not already NOT NULL)
DO $$ 
BEGIN
    -- Check and set full_name
    IF EXISTS (SELECT FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'full_name' AND is_nullable = 'YES') THEN
        ALTER TABLE profiles ALTER COLUMN full_name SET NOT NULL;
        ALTER TABLE profiles ALTER COLUMN full_name SET DEFAULT 'Default User';
    END IF;
    
    -- Check and set phone
    IF EXISTS (SELECT FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'phone' AND is_nullable = 'YES') THEN
        ALTER TABLE profiles ALTER COLUMN phone SET NOT NULL;
        ALTER TABLE profiles ALTER COLUMN phone SET DEFAULT '+910000000000';
    END IF;
    
    -- Check and set blood_group
    IF EXISTS (SELECT FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'blood_group' AND is_nullable = 'YES') THEN
        ALTER TABLE profiles ALTER COLUMN blood_group SET NOT NULL;
        ALTER TABLE profiles ALTER COLUMN blood_group SET DEFAULT 'O+';
    END IF;
    
    -- Check and set is_available_to_donate
    IF EXISTS (SELECT FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'is_available_to_donate' AND is_nullable = 'YES') THEN
        ALTER TABLE profiles ALTER COLUMN is_available_to_donate SET NOT NULL;
        ALTER TABLE profiles ALTER COLUMN is_available_to_donate SET DEFAULT FALSE;
    END IF;
END $$;

-- STEP 7: Add CHECK constraints (drop first if they exist, then add)
ALTER TABLE profiles
  DROP CONSTRAINT IF EXISTS profiles_phone_check;

ALTER TABLE profiles
  ADD CONSTRAINT profiles_phone_check CHECK (phone ~ '^\+91[0-9]{10}$');

ALTER TABLE profiles
  DROP CONSTRAINT IF EXISTS profiles_blood_group_check;

ALTER TABLE profiles
  ADD CONSTRAINT profiles_blood_group_check CHECK (blood_group IN ('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'));

-- STEP 8: Drop old policies if they exist, then create new ones
DROP POLICY IF EXISTS "Users can view their own profile data" ON profiles;
DROP POLICY IF EXISTS "Users can insert their own profile data" ON profiles;
DROP POLICY IF EXISTS "Users can update their own profile data" ON profiles;
DROP POLICY IF EXISTS "Authenticated users can search for available donors" ON profiles;

-- Create new RLS Policies
CREATE POLICY "Users can view their own profile data" 
  ON profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can insert their own profile data" 
  ON profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update their own profile data" 
  ON profiles FOR UPDATE
  USING (auth.uid() = id);

-- Allow authenticated users to search for available donors
CREATE POLICY "Authenticated users can search for available donors" 
  ON profiles FOR SELECT
  USING (
    is_available_to_donate = TRUE AND
    id != auth.uid()
  );

-- STEP 9: Create indexes for better performance (only if they don't exist)
CREATE INDEX IF NOT EXISTS idx_profiles_pincode ON profiles(pincode);
CREATE INDEX IF NOT EXISTS idx_profiles_blood_group ON profiles(blood_group);
CREATE INDEX IF NOT EXISTS idx_profiles_is_available_to_donate ON profiles(is_available_to_donate);
