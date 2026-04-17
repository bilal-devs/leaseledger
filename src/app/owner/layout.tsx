import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { LayoutDashboard, LogOut, Home, Users, CheckSquare } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default async function OwnerLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  return (
    <div className="flex min-h-screen bg-slate-50">
      <aside className="w-64 bg-slate-900 text-slate-100 flex flex-col">
        <div className="p-6">
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <LayoutDashboard className="h-6 w-6 text-emerald-500" />
            LeaseLedger
          </h2>
          <p className="text-slate-400 text-sm mt-1">Owner Portal</p>
        </div>
        <nav className="flex-1 px-4 space-y-2">
          <Link href="/owner" className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-slate-800 text-slate-300 transition-colors">
            <Home className="h-5 w-5" /> Assets
          </Link>
          <Link href="/owner/leases" className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-slate-800 text-slate-300 transition-colors">
            <Users className="h-5 w-5" /> Active Leases
          </Link>
          <Link href="/owner/verifications" className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-slate-800 text-slate-300 transition-colors">
            <CheckSquare className="h-5 w-5" /> Verifications
          </Link>
        </nav>
        <div className="p-4 border-t border-slate-800">
          <form action="/auth/signout" method="post">
            <Button variant="ghost" className="w-full justify-start text-slate-300 hover:text-white hover:bg-slate-800" type="submit">
              <LogOut className="h-5 w-5 mr-3" /> Sign Out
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
