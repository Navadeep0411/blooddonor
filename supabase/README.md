# Supabase Setup Instructions

## Database Setup

1. Create a new project on [Supabase](https://supabase.com)

2. Go to SQL Editor and run the migration file:
   - Copy the contents of `migrations/initial_schema.sql`
   - Paste and execute in Supabase SQL Editor

3. Get your project credentials:
   - Go to Project Settings > API
   - Copy the Project URL and anon/public key

4. Create `.env` file in the `frontend` directory:
   ```
   VITE_SUPABASE_URL=your_project_url
   VITE_SUPABASE_ANON_KEY=your_anon_key
   ```

## Tables

- **profiles**: Unified user profiles with all necessary details (full name, email, phone, blood group, pincode) and a new `is_available_to_donate` status.

## Security

Row Level Security (RLS) is enabled on the `profiles` table to ensure:
- Users can only access and update their own profile.
- Any authenticated user can search for other users who are `is_available_to_donate = true`, filtering by blood group and pincode.
- Users cannot see their own profile in search results for donors.

