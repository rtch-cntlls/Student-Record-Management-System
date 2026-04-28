'use server'

import { createClient } from '@/utils/supabaseServer' 
import { redirect } from 'next/navigation'
import { headers } from 'next/headers'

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


  const headerList = await headers();
  const userAgent = headerList.get('user-agent') || "";
  
  let deviceDisplay = "Web Client";
  if (/android/i.test(userAgent)) deviceDisplay = "Android Device";
  else if (/iPad|iPhone|iPod/.test(userAgent)) deviceDisplay = "iOS Device";
  else if (/Windows/i.test(userAgent)) deviceDisplay = "Windows PC";
  else if (/Macintosh/i.test(userAgent)) deviceDisplay = "Macintosh";
  else if (/Linux/i.test(userAgent)) deviceDisplay = "Linux PC";


  await supabase.from('activity_logs').insert({
    user_id: data.user.id,
    email: data.user.email,
    action: 'Login',
    device: deviceDisplay,
  });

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