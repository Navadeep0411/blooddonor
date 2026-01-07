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

// Get donor by user_id
export const getDonorByUserId = async (userId) => {
  const { data, error } = await supabase
    .from('donors')
    .select('*')
    .eq('user_id', userId)
    .single()
  
  if (error && error.code !== 'PGRST116') throw error // PGRST116 = no rows returned
  return data
}

// Create donor profile
export const createDonorProfile = async (donorData) => {
  const { data, error } = await supabase
    .from('donors')
    .insert([donorData])
    .select()
    .single()
  
  if (error) throw error
  return data
}

// Update donor profile
export const updateDonorProfile = async (userId, donorData) => {
  const { data, error } = await supabase
    .from('donors')
    .update(donorData)
    .eq('user_id', userId)
    .select()
    .single()
  
  if (error) throw error
  return data
}

// Search donors by blood group and pincode
export const searchDonors = async (bloodGroup, pincode) => {
  const { data, error } = await supabase
    .from('donors')
    .select('*')
    .eq('blood_group', bloodGroup)
    .eq('pincode', pincode)
  
  if (error) throw error
  return data || []
}

