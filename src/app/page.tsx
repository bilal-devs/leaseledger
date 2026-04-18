import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'

export default async function Home() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (user) {
    const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
    if (profile) {
      redirect(`/${profile.role.toLowerCase()}`)
    }
    // If user is logged in but profile is missing, we might be waiting for the trigger.
    // We can try to stay on a loading state or redirect to dashboard which might trigger a retry.
    // For now, let's redirect to 'tenant' as default or just wait.
    redirect('/tenant') 
  }

  redirect('/login')
}
