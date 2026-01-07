-- Fix RLS policies to allow profile creation during signup
-- Run this in your Supabase SQL Editor to fix the "row-level security policy" error

-- Option 1: Create a SECURITY DEFINER function to handle profile creation
-- This function runs with elevated privileges and can bypass RLS
CREATE OR REPLACE FUNCTION public.create_user_profile(
  user_id UUID,
  user_email TEXT,
  user_role TEXT,
  user_pincode TEXT
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, role, pincode)
  VALUES (user_id, user_email, user_role, user_pincode)
  ON CONFLICT (id) DO NOTHING;
END;
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION public.create_user_profile TO authenticated;
GRANT EXECUTE ON FUNCTION public.create_user_profile TO anon;

-- Option 2: If the function approach doesn't work, use this more permissive RLS policy
-- Drop existing policies
DROP POLICY IF EXISTS "Users can insert their own profile" ON profiles;

-- Create a more permissive policy that allows profile creation
-- This checks that the user is authenticated and the id matches
CREATE POLICY "Users can insert their own profile"
  ON profiles FOR INSERT
  WITH CHECK (
    auth.uid() IS NOT NULL AND 
    auth.uid() = id
  );

-- Ensure other policies are correct
DROP POLICY IF EXISTS "Users can view their own profile" ON profiles;
CREATE POLICY "Users can view their own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update their own profile" ON profiles;
CREATE POLICY "Users can update their own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);
