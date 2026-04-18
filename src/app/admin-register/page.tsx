import { signup } from '@/app/login/actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ShieldCheck } from 'lucide-react'

export default async function AdminRegisterPage(
  props: {
    searchParams: Promise<{ message: string }>
  }
) {
  const searchParams = await props.searchParams
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 p-4">
      <div className="w-full max-w-md bg-slate-900 rounded-2xl shadow-2xl border border-slate-800 p-8">
        <div className="mb-8 text-center">
          <div className="mx-auto w-12 h-12 bg-red-500/10 rounded-full flex items-center justify-center mb-4">
            <ShieldCheck className="h-6 w-6 text-red-500" />
          </div>
          <h1 className="text-2xl font-bold text-white">Admin Provisioning</h1>
          <p className="text-slate-400 text-sm mt-2">Initialize superuser credentials</p>
        </div>

        {searchParams?.message && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-md mb-6 text-sm">
            {searchParams.message}
          </div>
        )}

        <form className="space-y-4" method="post">
          <div className="space-y-2">
            <Label htmlFor="signup-name" className="text-slate-300">System Identity (Full Name)</Label>
            <Input id="signup-name" name="full_name" placeholder="Super Admin" className="bg-slate-800 border-slate-700 text-white" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="signup-email" className="text-slate-300">Secure Email</Label>
            <Input id="signup-email" name="email" type="email" placeholder="admin@leaseledger.com" className="bg-slate-800 border-slate-700 text-white" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="signup-password" className="text-slate-300">Master Password</Label>
            <Input id="signup-password" name="password" type="password" className="bg-slate-800 border-slate-700 text-white" required />
          </div>
          <input type="hidden" name="role" value="ADMIN" />
          
          <Button type="submit" formAction={signup} className="w-full bg-red-600 hover:bg-red-700 text-white border-none mt-4 py-6 text-lg font-bold">
            Initialize Admin
          </Button>
        </form>
        
        <p className="text-center text-xs text-slate-500 mt-8">
          Warning: Unauthorized access to this page is monitored.
        </p>
      </div>
    </div>
  )
}
