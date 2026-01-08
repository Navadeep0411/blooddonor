# Supabase Setup Guide

Follow these steps to connect your Blood Donation app to Supabase:

## Step 1: Create a Supabase Project

1. Go to [https://supabase.com](https://supabase.com)
2. Sign up or log in
3. Click "New Project"
4. Fill in:
   - **Name**: Blood Donor App (or any name you prefer)
   - **Database Password**: Create a strong password (save it securely)
   - **Region**: Choose the closest region to your users
5. Click "Create new project" and wait for it to be set up (takes 1-2 minutes)

## Step 2: Set Up Database Schema

1. In your Supabase project dashboard, go to **SQL Editor** (left sidebar)
2. Click "New query"
3. Open the file: `supabase/migrations/initial_schema.sql`
4. Copy the entire contents of that file
5. Paste it into the SQL Editor
6. Click "Run" (or press Ctrl/Cmd + Enter)
7. You should see "Success. No rows returned" - this means the tables were created successfully

## Step 3: Get Your API Credentials

1. In your Supabase dashboard, go to **Settings** (gear icon in left sidebar)
2. Click **API** under Project Settings
3. You'll see two important values:
   - **Project URL**: Something like `https://xxxxx.supabase.co`
   - **anon/public key**: A long string starting with `eyJ...`

## Step 4: Configure Environment Variables

1. Navigate to the `frontend` directory
2. Create a new file named `.env` (not `.env.example`)
3. Copy the contents from `.env.example`:
   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key-here
   ```
4. Replace the placeholder values with your actual values from Step 3:
   ```env
   VITE_SUPABASE_URL=https://xxxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   ```

## Step 5: Verify the Connection

1. Make sure your development server is running:
   ```bash
   cd frontend
   npm run dev
   ```
2. Open your browser console (F12)
3. You should NOT see the warning about missing Supabase environment variables
4. Try registering a new user to test the connection

## Step 6: Enable Email Authentication (Optional but Recommended)

1. In Supabase dashboard, go to **Authentication** > **Providers**
2. Make sure **Email** is enabled
3. Configure email templates if needed (under **Email Templates**)

## Troubleshooting

### "Missing Supabase environment variables" warning
- Make sure your `.env` file is in the `frontend` directory (not the root)
- Make sure the variable names start with `VITE_`
- Restart your dev server after creating/updating `.env`

### Database errors
- Make sure you ran the migration SQL script in Step 2
- Check the SQL Editor for any error messages
- Verify that the `profiles` and `donors` tables exist in the Table Editor

### Authentication not working
- Check that Email provider is enabled in Authentication settings
- Verify your API keys are correct in `.env`
- Check browser console for specific error messages

## Security Notes

- Never commit your `.env` file to git (it's already in `.gitignore`)
- The `anon` key is safe to use in frontend code (it's public)
- Row Level Security (RLS) is enabled to protect your data
- Users can only access their own data

## Next Steps

Once Supabase is connected, you can:
- Register new users
- Create donor profiles
- Search for blood donors
- All data will be securely stored in your Supabase database


