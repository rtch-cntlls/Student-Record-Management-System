'use server'

import { createServerSupabaseClient } from '@/utils/supabaseServer'
import { redirect } from 'next/navigation'

export async function login(formData) {
  const supabase = await createServerSupabaseClient()

  const email = formData.get('email')
  const password = formData.get('password')

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error || !data?.user) {
    return { error: "Invalid login credentials" }
  }

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', data.user.id)
    .single()

  if (profileError || !profile) {
    return { error: "Could not fetch user profile" }
  }

  if (profile.role === 'INV Administrator') {
    redirect('/Inventory/dashboard')
  }

  if (profile.role === 'Administrator') {
    redirect('/Form137/dashboard')
  }

  return { error: "Access denied: User role not authorized." }
}