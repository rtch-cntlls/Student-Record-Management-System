'use server'

import { createClient } from '@/utils/supabaseServer' 
import { redirect } from 'next/navigation'

export async function login(formData) {
  const supabase = await createClient() 
  
  const email = formData.get('email')
  const password = formData.get('password')

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error) {
    return { error: "Invalid login credentials" }
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', data.user.id)
    .single()

  if (profile?.role === 'INV Administrator') {
    redirect('/Inventory/dashboard')
  } else {
    redirect('/Form137/dashboard') 
  }
}