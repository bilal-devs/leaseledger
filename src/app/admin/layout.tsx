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
    <div className="flex min-h-screen bg-background text-foreground selection:bg-emerald-500/30">
      {/* High-Security Admin Sidebar */}
      <aside className="w-80 bg-[#0a0c10] text-sidebar-foreground flex flex-col shadow-[10px_0_40px_rgba(0,0,0,0.4)] border-r border-white/5 z-30 overflow-hidden relative">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 via-blue-500 to-emerald-500 animate-gradient-x"></div>
        
        <div className="p-8 pb-12">
          <div className="flex items-center gap-4 mb-4">
            <div className="relative">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-red-500 to-red-700 flex items-center justify-center shadow-2xl shadow-red-500/20 rotate-3">
                <Shield className="h-7 w-7 text-white" />
              </div>
              <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-[#0a0c10] animate-pulse"></div>
            </div>
            <div>
              <h2 className="text-2xl font-black tracking-tighter text-white">Administration</h2>
              <p className="text-[10px] font-bold text-white/30 uppercase tracking-[0.3em]">Platform Oversight</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-6 space-y-2">
          <div className="pb-4 px-2">
            <p className="text-[10px] font-black text-white/20 uppercase tracking-[0.25em]">Master Control</p>
          </div>
          
          <Link href="/admin" className="group flex items-center gap-4 px-4 py-3.5 rounded-2xl hover:bg-white/5 text-white/60 hover:text-white transition-all duration-300 border border-transparent hover:border-white/5">
            <LayoutDashboard className="h-5 w-5 group-hover:text-red-400 transition-colors" /> 
            <span className="font-bold tracking-tight">Overview</span>
          </Link>

          <Link href="/admin/owners" className="group flex items-center gap-4 px-4 py-3.5 rounded-2xl hover:bg-white/5 text-white/60 hover:text-white transition-all duration-300 border border-transparent hover:border-white/5">
            <Users className="h-5 w-5 group-hover:text-red-400 transition-colors" /> 
            <span className="font-bold tracking-tight">Users</span>
          </Link>

          <Link href="/admin/assets" className="group flex items-center gap-4 px-4 py-3.5 rounded-2xl hover:bg-white/5 text-white/60 hover:text-white transition-all duration-300 border border-transparent hover:border-white/5">
            <Building2 className="h-5 w-5 group-hover:text-red-400 transition-colors" /> 
            <span className="font-bold tracking-tight">Assets</span>
          </Link>

          <Link href="/admin/verifications" className="group flex items-center gap-4 px-4 py-3.5 rounded-2xl hover:bg-white/5 text-white/60 hover:text-white transition-all duration-300 border border-transparent hover:border-white/5">
            <CheckSquare className="h-5 w-5 group-hover:text-red-400 transition-colors" /> 
            <span className="font-bold tracking-tight">Verifications</span>
          </Link>
        </nav>

        <div className="mt-auto p-8 border-t border-white/5 bg-black/40">
          <div className="flex items-center gap-3 mb-6 px-2">
            <div className="w-8 h-8 rounded-full bg-slate-800 border border-white/10 flex items-center justify-center text-[10px] font-bold text-white uppercase">AD</div>
            <div className="overflow-hidden">
              <p className="text-xs font-bold text-white truncate">Administrator</p>
              <p className="text-[10px] text-white/30 truncate">{user.email}</p>
            </div>
          </div>
          
          <form action="/auth/signout" method="post">
            <Button variant="ghost" className="w-full justify-start text-white/40 hover:text-red-400 hover:bg-red-500/10 transition-all rounded-xl h-12" type="submit">
              <LogOut className="h-5 w-5 mr-3" /> 
              <span className="font-bold tracking-widest text-[10px]">LOGOUT</span>
            </Button>
          </form>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto relative bg-[#0f1115]">
        <div className="absolute top-0 right-0 w-full h-full bg-[radial-gradient(circle_at_100%_0%,_#1a1d23_0%,_transparent_50%)] pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-full h-full bg-[radial-gradient(circle_at_0%_100%,_#14171c_0%,_transparent_50%)] pointer-events-none"></div>
        
        <div className="p-12 relative z-10">
          <div className="animate-in fade-in slide-in-from-right-8 duration-1000">
            {children}
          </div>
        </div>
      </main>
    </div>
  )
}
