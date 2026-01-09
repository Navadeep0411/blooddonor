import { supabase } from './supabase'

// Get user profile
export const getUserProfile = async (userId) => {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single()
  
  if (error) throw error
  return data
}

// Search for available users (who are donors) by blood group and pincode
export const searchAvailableDonors = async (bloodGroup, pincode) => {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, blood_group, pincode, phone')
    .eq('is_available_to_donate', true)
    .eq('blood_group', bloodGroup)
    .eq('pincode', pincode)
  
  if (error) throw error
  return data || []
}

// Update user profile (used for updating availability status)
export const updateProfile = async (userId, profileData) => {
  const { data, error } = await supabase
    .from('profiles')
    .update(profileData)
    .eq('id', userId)
    .select()
    .single()
  
  if (error) throw error
  return data
}
