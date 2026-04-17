import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Shield, LayoutDashboard, LogOut, Home, Users, CheckSquare, Building2 } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  if (profile?.role !== 'ADMIN') redirect('/')

  return (
    <div className="flex min-h-screen bg-slate-50">
      <aside className="w-64 bg-slate-950 text-slate-100 flex flex-col border-r border-slate-800">
        <div className="p-6">
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Shield className="h-6 w-6 text-red-500" />
            AdminCP
          </h2>
          <p className="text-slate-400 text-xs mt-1 uppercase tracking-tighter">System Administrator</p>
        </div>
        <nav className="flex-1 px-4 space-y-1">
          <Link href="/admin" className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-slate-900 text-slate-300 transition-colors">
            <LayoutDashboard className="h-5 w-5" /> Overview
          </Link>
          <Link href="/admin/owners" className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-slate-900 text-slate-300 transition-colors">
            <Users className="h-5 w-5" /> Business Owners
          </Link>
          <Link href="/admin/assets" className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-slate-900 text-slate-300 transition-colors">
            <Building2 className="h-5 w-5" /> All Assets
          </Link>
          <Link href="/admin/verifications" className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-slate-900 text-slate-300 transition-colors">
            <CheckSquare className="h-5 w-5" /> System Verifications
          </Link>
        </nav>
        <div className="p-4 border-t border-slate-900">
          <form action="/auth/signout" method="post">
            <Button variant="ghost" className="w-full justify-start text-slate-400 hover:text-white hover:bg-slate-900" type="submit">
              <LogOut className="h-5 w-5 mr-3" /> Exit System
            </Button>
          </form>
        </div>
      </aside>
      <main className="flex-1 p-8 overflow-y-auto">
        {children}
      </main>
    </div>
  )
}
