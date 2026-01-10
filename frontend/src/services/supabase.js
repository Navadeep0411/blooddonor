import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || ''
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || ''

// Validate environment variables
const isConfigured = supabaseUrl && supabaseAnonKey && 
                     supabaseUrl !== 'https://placeholder.supabase.co' &&
                     supabaseAnonKey !== 'placeholder-key'

// Create Supabase client
export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder-key',
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
    },
  }
)

// Log warning if env vars are missing (only in development)
if (!isConfigured && import.meta.env.DEV) {
  console.warn('⚠️ Supabase is not configured!')
  console.warn('Please create a .env file in the frontend directory with:')
  console.warn('VITE_SUPABASE_URL=your_supabase_url')
  console.warn('VITE_SUPABASE_ANON_KEY=your_supabase_anon_key')
  console.warn('See SUPABASE_SETUP.md for detailed instructions.')
}

// Export a helper to check if Supabase is configured
export const isSupabaseConfigured = () => isConfigured

