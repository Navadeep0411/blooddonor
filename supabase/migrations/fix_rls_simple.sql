-- Simple fix for RLS policy violation during signup
-- Run this in your Supabase SQL Editor

-- Drop and recreate the insert policy with a check for authenticated users
DROP POLICY IF EXISTS "Users can insert their own profile" ON profiles;

CREATE POLICY "Users can insert their own profile"
  ON profiles FOR INSERT
  WITH CHECK (
    auth.uid() IS NOT NULL AND 
    auth.uid() = id
  );


