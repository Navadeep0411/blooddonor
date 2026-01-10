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
        if (import.meta.env.DEV) {
          console.error('Error getting session:', error)
        }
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
      if (userProfile) {
        setProfile(userProfile)
      } else {
        if (import.meta.env.DEV) {
          console.warn('No profile found for user:', userId)
        }
        setProfile(null)
      }
    } catch (error) {
      if (import.meta.env.DEV) {
        console.error('Error loading profile:', error)
      }
      // Don't set profile to null if it's a column missing error - that means migration wasn't run
      if (error.message && error.message.includes('column') && error.message.includes('does not exist')) {
        if (import.meta.env.DEV) {
          console.error('Database migration not run! Please run the migration SQL in Supabase.')
        }
        alert('Database schema mismatch! Please run the migration SQL file in your Supabase SQL Editor.')
      }
      setProfile(null)
    } finally {
      setLoading(false)
    }
  }

  const signUp = async (full_name, email, password, phone, blood_group, pincode) => {
    try {
      // Validate inputs
      if (!full_name.trim()) {
        throw new Error('Full name is required')
      }
      if (!email) {
        throw new Error('Email is required')
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        throw new Error('Please enter a valid email address')
      }
      if (!password || password.length < 6) {
        throw new Error('Password must be at least 6 characters')
      }
      if (!phone || phone.replace(/\D/g, '').length !== 10) {
        throw new Error('Phone number is required and must be 10 digits')
      }
      if (!blood_group) {
        throw new Error('Blood group is required')
      }
      if (!pincode || pincode.length !== 6 || !/^\d{6}$/.test(pincode)) {
        throw new Error('Pincode is required and must be exactly 6 digits')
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

      // Create profile with default is_available_to_donate = false
      const phoneFormatted = `+91${phone.replace(/\D/g, '')}`
      const { error: profileError } = await supabase
        .from('profiles')
        .insert([
          {
            id: authData.user.id,
            full_name: full_name.trim(),
            email: email,
            phone: phoneFormatted,
            blood_group: blood_group,
            pincode: pincode,
            is_available_to_donate: false, // Default to false
          },
        ])

      if (profileError) {
        if (import.meta.env.DEV) {
          console.error('Profile creation error:', profileError)
        }
        throw profileError
      }

      return { user: authData.user, error: null }
    } catch (error) {
      return { user: null, error: error.message }
    }
  }

  const updateAvailabilityStatus = async (userId, status) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .update({ is_available_to_donate: status })
        .eq('id', userId)
        .select()
        .single()
      
      if (error) throw error
      
      // Update local profile state
      setProfile(prev => ({ ...prev, is_available_to_donate: status }))
      return { data, error: null }
    } catch (error) {
      if (import.meta.env.DEV) {
        console.error('Error updating availability status:', error)
      }
      return { data: null, error: error.message }
    }
  }

  const signIn = async (email, password) => {
    try {
      if (import.meta.env.DEV) {
        console.log('Attempting to sign in:', email)
      }
      
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) {
        if (import.meta.env.DEV) {
          console.error('Sign in error:', error)
        }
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
        if (import.meta.env.DEV) {
          console.error('No user data returned')
        }
        return { user: null, error: 'Failed to sign in. Please try again.' }
      }

      if (import.meta.env.DEV) {
        console.log('Sign in successful:', data.user.id)
      }
      
      // Load profile after successful sign in
      await loadProfile(data.user.id)

      return { user: data.user, error: null }
    } catch (error) {
      if (import.meta.env.DEV) {
        console.error('Unexpected sign in error:', error)
      }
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
    updateAvailabilityStatus,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

