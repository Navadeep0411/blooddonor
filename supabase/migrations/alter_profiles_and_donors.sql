-- Remove the 'role' column from the profiles table
ALTER TABLE profiles DROP COLUMN role;

-- Add an 'is_available' column to the donors table
ALTER TABLE donors ADD COLUMN is_available BOOLEAN DEFAULT FALSE;

-- Drop the old RLS policy for searching donors
DROP POLICY IF EXISTS "Patients can search donors by pincode and blood group" ON donors;

-- Create a new RLS policy to allow any authenticated user to search donors
CREATE POLICY "Authenticated users can search donors by pincode and blood group"
  ON donors FOR SELECT
  USING (auth.uid() IS NOT NULL);