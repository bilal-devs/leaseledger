import { createClient } from '@/utils/supabase/server'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { SubmitRentDialog } from './components/submit-rent-dialog'
import { PaymentChart } from '@/components/payment-chart'
import { Receipt, ShieldCheck } from 'lucide-react'

export default async function TenantDashboard() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  // Fetch active lease
  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single()
  const email = profile?.email
  
  // Link lease if invited
  if (email) {
    const { data: strandedLeases } = await supabase.from('leases').select('id').eq('invite_email', email).is('tenant_id', null)
    if (strandedLeases && strandedLeases.length > 0) {
      for (const lease of strandedLeases) {
        await supabase.from('leases').update({ tenant_id: user.id, invite_email: null }).eq('id', lease.id)
      }
    }
  }

  const { data: lease } = await supabase
    .from('leases')
    .select('*, assets(*), profiles!leases_owner_id_fkey(full_name, email)') 
    .eq('tenant_id', user.id)
    .eq('is_active', true)
    .maybeSingle()

  if (!lease) {
    return (
      <div className="text-center py-20 bg-white rounded-xl shadow-sm border border-slate-200">
        <h3 className="text-xl font-medium text-slate-800">No Active Lease</h3>
        <p className="text-slate-500 mt-2">You don't have an active lease assigned to your account yet.</p>
        <p className="text-slate-400 text-sm mt-1">Please ask your property owner to send you an invite.</p>
      </div>
    )
  }

  // Fetch payments with verified_by roleinfo
  const { data: payments } = await supabase
    .from('payments')
    .select('*, profiles!payments_verified_by_fkey(role)')
    .eq('lease_id', lease.id)
    .order('due_date', { ascending: false })

  // Prepare chart data (last 6 months)
  const chartData = payments ? Object.values(payments.reduce((acc: any, p: any) => {
    const month = new Date(p.due_date).toLocaleString('default', { month: 'short' })
    if (!acc[month]) acc[month] = { month, amount: 0 }
    if (p.status === 'VERIFIED') acc[month].amount += Number(p.amount)
    return acc
  }, {})).reverse() as any : []

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Welcome Back</h1>
        <p className="text-slate-500 mt-1">Manage your rent and view lease details.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          <Card>
            <CardHeader className="border-b border-slate-100 bg-emerald-50/50">
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle className="text-xl">{lease.assets?.address}</CardTitle>
                  <CardDescription className="mt-1 text-slate-600">Your Current Residence</CardDescription>
                </div>
                <Badge className="bg-emerald-500 hover:bg-emerald-600">Active Lease</Badge>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                <div>
                  <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Monthly Rent</p>
                  <p className="text-xl font-bold text-slate-900 mt-1">${lease.monthly_rent}</p>
                </div>
                <div>
                  <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Start Date</p>
                  <p className="text-md font-medium text-slate-900 mt-1">{new Date(lease.start_date).toLocaleDateString()}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Owner Contact</p>
                  <p className="text-md font-medium text-slate-900 mt-1">{lease.profiles?.full_name}</p>
                  <p className="text-sm text-slate-500">{lease.profiles?.email}</p>
                </div>
              </div>
              {lease.agreement_url && (
                <div className="mt-6 pt-6 border-t border-slate-100">
                  <a href={lease.agreement_url} target="_blank" rel="noreferrer" className="text-emerald-600 hover:text-emerald-700 font-medium inline-flex items-center text-sm">
                      View Lease Agreement PDF →
                  </a>
                </div>
              )}
            </CardContent>
          </Card>

          <PaymentChart 
            title="Rent Payment History" 
            description="Verified payments over the last few months."
            data={chartData.length > 0 ? chartData : [{ month: 'Oct', amount: 0 }, { month: 'Nov', amount: 0 }, { month: 'Dec', amount: 0 }]} 
          />
        </div>

        <Card className="flex flex-col justify-center items-center text-center p-8 bg-slate-900 text-white h-fit sticky top-24">
          <div className="rounded-full bg-slate-800 p-4 mb-4">
            <Receipt className="h-8 w-8 text-emerald-400" />
          </div>
          <h3 className="text-lg font-semibold mb-2">Rent is due on the 1st</h3>
          <p className="text-slate-400 text-sm mb-6">Easily submit your rent payment receipt below to notify the owner.</p>
          <SubmitRentDialog leaseId={lease.id} userId={user.id} amount={lease.monthly_rent} />
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Payment History</CardTitle>
          <CardDescription>A record of your rent submissions and verifications.</CardDescription>
        </CardHeader>
        <CardContent>
          {(!payments || payments.length === 0) ? (
            <div className="text-center py-10 bg-slate-50 rounded-lg">
              <p className="text-slate-500 text-sm">No payment records found.</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Due Date</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Submitted On</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payments.map((payment: any) => (
                  <TableRow key={payment.id}>
                    <TableCell className="font-medium">{new Date(payment.due_date).toLocaleDateString()}</TableCell>
                    <TableCell>${payment.amount}</TableCell>
                    <TableCell>{new Date(payment.created_at).toLocaleDateString()}</TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-1">
                        <Badge variant={
                          payment.status === 'VERIFIED' ? 'default' :
                          payment.status === 'REJECTED' ? 'destructive' : 'secondary'
                        } className={payment.status === 'VERIFIED' ? 'bg-emerald-500 w-fit' : 'w-fit'}>
                          {payment.status}
                        </Badge>
                        {payment.status === 'VERIFIED' && payment.profiles?.role === 'ADMIN' && (
                          <span className="text-[10px] text-emerald-600 font-bold uppercase tracking-widest flex items-center gap-1">
                            <ShieldCheck className="h-3 w-3" /> System Verified
                          </span>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
