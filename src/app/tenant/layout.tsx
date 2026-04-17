import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { LogOut, Receipt } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default async function TenantLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between shadow-sm sticky top-0 z-10">
        <h2 className="text-xl font-bold flex items-center gap-2 text-slate-900">
          <Receipt className="h-5 w-5 text-emerald-500" />
          Tenant Portal
        </h2>
        <form action="/auth/signout" method="post">
          <Button variant="ghost" className="text-slate-500 hover:text-slate-900" type="submit">
            <LogOut className="h-4 w-4 mr-2" /> Sign Out
          </Button>
        </form>
      </header>
      <main className="flex-1 p-4 md:p-8 overflow-y-auto max-w-5xl mx-auto w-full">
        {children}
      </main>
    </div>
  )
}
