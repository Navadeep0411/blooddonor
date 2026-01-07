import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../services/supabase'
import { getUserProfile } from '../services/api'

const AuthContext = createContext({})

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Check active session
    supabase.auth.getSession()
      .then(({ data: { session } }) => {
        setUser(session?.user ?? null)
        if (session?.user) {
          loadProfile(session.user.id)
        } else {
          setLoading(false)
        }
      })
      .catch((error) => {
        console.error('Error getting session:', error)
        setLoading(false)
      })

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
      if (session?.user) {
        loadProfile(session.user.id)
      } else {
        setProfile(null)
        setLoading(false)
      }
    })

    return () => {
      if (subscription) {
        subscription.unsubscribe()
      }
    }
  }, [])

  const loadProfile = async (userId) => {
    try {
      const userProfile = await getUserProfile(userId)
      setProfile(userProfile)
    } catch (error) {
      console.error('Error loading profile:', error)
      setProfile(null)
    } finally {
      setLoading(false)
    }
  }

  const signUp = async (email, password, role, pincode) => {
    try {
      // Validate pincode
      if (!pincode || pincode.length !== 6) {
        throw new Error('Pincode is required and must be 6 digits')
      }

      // Create auth user
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
      })

      if (authError) throw authError

      if (!authData.user) {
        throw new Error('Failed to create user account')
      }

      // Create profile using RPC function (bypasses RLS) or direct insert
      // Try RPC function first (if it exists), fallback to direct insert
      let profileError = null
      
      // Try using the database function first (if it exists)
      const { error: rpcError } = await supabase.rpc('create_user_profile', {
        user_id: authData.user.id,
        user_email: email,
        user_role: role,
        user_pincode: pincode,
      })

      if (rpcError) {
        // If RPC function doesn't exist or fails, try direct insert
        console.log('RPC function not available, trying direct insert:', rpcError.message)
        const { error: insertError } = await supabase
          .from('profiles')
          .insert([
            {
              id: authData.user.id,
              email: email,
              role: role,
              pincode: pincode,
            },
          ])
        profileError = insertError
      } else {
        profileError = null
      }

      if (profileError) {
        console.error('Profile creation error:', profileError)
        throw profileError
      }

      return { user: authData.user, error: null }
    } catch (error) {
      return { user: null, error: error.message }
    }
  }

  const signIn = async (email, password) => {
    try {
      console.log('Attempting to sign in:', email)
      
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) {
        console.error('Sign in error:', error)
        // Provide more helpful error messages
        let errorMessage = error.message
        
        if (error.message.includes('Invalid login credentials') || error.message.includes('Invalid')) {
          errorMessage = 'Invalid email or password. Please check your credentials.'
        } else if (error.message.includes('Email not confirmed') || error.message.includes('not confirmed')) {
          errorMessage = 'Please check your email and confirm your account. If you didn\'t receive an email, check your spam folder or disable email confirmation in Supabase settings.'
        } else if (error.message.includes('email')) {
          errorMessage = 'Invalid email address format.'
        }
        
        return { user: null, error: errorMessage }
      }

      if (!data || !data.user) {
        console.error('No user data returned')
        return { user: null, error: 'Failed to sign in. Please try again.' }
      }

      console.log('Sign in successful:', data.user.id)
      
      // Load profile after successful sign in
      await loadProfile(data.user.id)

      return { user: data.user, error: null }
    } catch (error) {
      console.error('Unexpected sign in error:', error)
      return { user: null, error: error.message || 'An unexpected error occurred. Please try again.' }
    }
  }

  const signOut = async () => {
    await supabase.auth.signOut()
    setUser(null)
    setProfile(null)
  }

  const value = {
    user,
    profile,
    loading,
    signUp,
    signIn,
    signOut,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

