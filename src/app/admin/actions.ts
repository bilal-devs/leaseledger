'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

export async function approveUserAction(userId: string) {
  const supabase = await createClient()

  // Ensure caller is admin
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthorized')

  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  if (profile?.role !== 'ADMIN') throw new Error('Forbidden')

  const { error } = await supabase
    .from('profiles')
    .update({ is_approved: true })
    .eq('id', userId)

  if (error) {
    console.error('Error approving user:', error)
    throw new Error('Failed to approve user')
  }

  revalidatePath('/admin')
}
