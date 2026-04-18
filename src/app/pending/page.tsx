import { ShieldAlert, LogOut } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function PendingApprovalPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl border border-slate-100 p-8 text-center relative overflow-hidden">
        {/* Verification Icon */}
        <div className="mx-auto w-16 h-16 bg-amber-50 rounded-full flex items-center justify-center mb-6 relative z-10">
          <ShieldAlert className="h-8 w-8 text-amber-500" />
        </div>
        
        <h1 className="text-2xl font-bold text-slate-900 mb-2 relative z-10">Account Pending Verification</h1>
        <p className="text-slate-600 mb-8 relative z-10 text-sm leading-relaxed">
          Your account has been created successfully, but it requires administrator approval before you can access the platform features. We will notify you once your account is activated.
        </p>

        <form action="/auth/signout" method="post" className="relative z-10">
          <Button variant="outline" className="w-full text-slate-600 hover:text-slate-900 font-medium h-12" type="submit">
            <LogOut className="mr-2 h-4 w-4" />
            Return to Login
          </Button>
        </form>
      </div>
    </div>
  )
}
