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

## Tables Created

- **profiles**: Stores user profile information (email, role, pincode)
- **donors**: Stores donor-specific information (name, blood group, location, phone)

## Security

Row Level Security (RLS) is enabled on both tables to ensure:
- Users can only access their own profile
- Patients can search donors by pincode and blood group
- Donors can manage their own donor profile

