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
    <div className="flex min-h-screen bg-background">
      {/* Premium Sidebar */}
      <aside className="w-72 bg-sidebar text-sidebar-foreground flex flex-col shadow-[4px_0_24px_rgba(0,0,0,0.1)] border-r border-sidebar-border z-20">
        <div className="p-8 pb-10">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <LayoutDashboard className="h-6 w-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold tracking-tight text-white">LeaseLedger</h2>
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                <p className="text-emerald-100/40 text-[10px] uppercase font-bold tracking-wider">Owner Cloud</p>
              </div>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-4 space-y-1.5">
          <p className="px-4 text-[10px] font-bold text-emerald-100/20 uppercase tracking-[0.2em] mb-3">Portfolio Management</p>
          <Link href="/owner" className="group flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-white/5 text-sidebar-foreground/70 hover:text-white transition-all duration-200">
            <Home className="h-5 w-5 group-hover:text-emerald-400 transition-colors" /> 
            <span className="font-medium">Property Assets</span>
          </Link>
          <Link href="/owner/leases" className="group flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-white/5 text-sidebar-foreground/70 hover:text-white transition-all duration-200">
            <Users className="h-5 w-5 group-hover:text-emerald-400 transition-colors" /> 
            <span className="font-medium">Active Lease Groups</span>
          </Link>
          <Link href="/owner/verifications" className="group flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-white/5 text-sidebar-foreground/70 hover:text-white transition-all duration-200">
            <CheckSquare className="h-5 w-5 group-hover:text-emerald-400 transition-colors" /> 
            <span className="font-medium">Transaction Audit</span>
          </Link>
        </nav>

        <div className="p-6 border-t border-white/5 bg-black/10">
          <div className="mb-4 px-2">
            <p className="text-xs font-semibold text-white/40 truncate">{user.email}</p>
          </div>
          <form action="/auth/signout" method="post">
            <Button variant="ghost" className="w-full justify-start text-sidebar-foreground/60 hover:text-white hover:bg-red-500/10 hover:border-red-500/20 border border-transparent transition-all h-11" type="submit">
              <LogOut className="h-5 w-5 mr-3 text-red-400/60" /> 
              <span className="font-semibold">Logout</span>
            </Button>
          </form>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto relative">
        <div className="absolute top-0 right-0 w-1/3 h-1/4 bg-emerald-500/5 blur-[120px] pointer-events-none"></div>
        <div className="p-10 relative z-10">
          {children}
        </div>
      </main>
    </div>
  )
}
