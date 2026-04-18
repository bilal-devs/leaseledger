import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { LogOut, Receipt } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default async function TenantLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  return (
    <div className="flex flex-col min-h-screen bg-background relative">
      <div className="absolute top-0 left-0 w-full h-1/2 bg-[radial-gradient(circle_at_50%_0%,_var(--color-secondary),_transparent)] opacity-20 pointer-events-none"></div>
      
      <header className="backdrop-blur-md bg-white/80 dark:bg-black/40 border-b border-border px-8 py-5 flex items-center justify-between shadow-sm sticky top-0 z-50">
        <div className="flex items-center gap-4">
          <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
            <Receipt className="h-6 w-6 text-emerald-600" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold tracking-tight text-foreground">Tenant Workspace</h2>
            <p className="text-[10px] uppercase tracking-widest font-bold text-muted-foreground">Certified Account</p>
          </div>
        </div>
        
        <div className="flex items-center gap-6">
          <div className="hidden sm:block text-right">
            <p className="text-xs font-bold text-foreground">Verified Session</p>
            <p className="text-[10px] text-muted-foreground truncate max-w-[150px]">{user.email}</p>
          </div>
          <form action="/auth/signout" method="post">
            <Button variant="outline" className="border-red-500/20 text-red-600 hover:bg-red-50 shadow-sm" type="submit">
              <LogOut className="h-4 w-4 mr-2" /> Security Log Out
            </Button>
          </form>
        </div>
      </header>

      <main className="flex-1 p-6 md:p-12 overflow-y-auto max-w-6xl mx-auto w-full relative z-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
        {children}
      </main>
      
      <footer className="py-8 text-center text-muted-foreground/30 text-xs">
        Powered by LeaseLedger Infrastructure &bull; 2026
      </footer>
    </div>
  )
}
