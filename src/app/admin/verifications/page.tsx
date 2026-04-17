import { createClient } from '@/utils/supabase/server'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { revalidatePath } from 'next/cache'
import { ShieldCheck } from 'lucide-react'

export default async function AdminVerificationsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data: payments } = await supabase
    .from('payments')
    .select('*, leases!inner(owner_id, assets(address), profiles!leases_tenant_id_fkey(full_name, email))')
    .eq('status', 'SUBMITTED')
    .order('created_at', { ascending: false })

  async function systemVerify(formData: FormData) {
    'use server'
    const supabaseServer = await createClient()
    const paymentId = formData.get('payment_id') as string
    const { data: { user: adminUser } } = await supabaseServer.auth.getUser()
    
    if (adminUser && paymentId) {
      await supabaseServer.from('payments').update({
        status: 'VERIFIED',
        verified_at: new Date().toISOString(),
        verified_by: adminUser.id
      }).eq('id', paymentId)
      revalidatePath('/admin/verifications')
    }
  }

  async function systemReject(formData: FormData) {
    'use server'
    const supabaseServer = await createClient()
    const paymentId = formData.get('payment_id') as string
    
    if (paymentId) {
      await supabaseServer.from('payments').update({
        status: 'REJECTED'
      }).eq('id', paymentId)
      revalidatePath('/admin/verifications')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">System Verifications</h1>
          <p className="text-slate-500">Global queue for payment proof verification.</p>
        </div>
        <Badge variant="outline" className="text-red-600 border-red-200 bg-red-50 py-1 px-3">
          <ShieldCheck className="h-4 w-4 mr-2" /> Administrative Override Active
        </Badge>
      </div>

      {(!payments || payments.length === 0) ? (
        <div className="text-center py-20 bg-white rounded-xl border border-dashed border-slate-300">
          <p className="text-slate-500">No pending payments in the system.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {payments.map((payment: any) => (
            <Card key={payment.id} className="border-red-100">
              <CardHeader className="pb-3 border-b border-slate-100 bg-slate-50/50">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-lg text-amber-600">${payment.amount}</CardTitle>
                    <CardDescription className="mt-1 font-medium text-slate-700">
                      Property: {payment.leases.assets?.address}
                    </CardDescription>
                  </div>
                  <Badge className="bg-amber-100 text-amber-800 border-amber-300">
                    PENDING ADMIN
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="pt-4 space-y-4">
                <div className="text-sm space-y-1 text-slate-600">
                  <p><span className="font-medium text-slate-800">Tenant:</span> {payment.leases.profiles?.full_name || payment.leases.profiles?.email}</p>
                  <p><span className="font-medium text-slate-800">Due Date:</span> {payment.due_date}</p>
                </div>
                {payment.proof_url && (
                  <div className="rounded-md border border-slate-200 overflow-hidden bg-slate-100 cursor-zoom-in">
                    <img src={payment.proof_url} alt="Payment Proof" className="w-full h-40 object-cover" />
                  </div>
                )}
                
                <div className="flex gap-2 pt-2">
                  <form action={systemVerify} className="flex-1">
                    <input type="hidden" name="payment_id" value={payment.id} />
                    <Button type="submit" className="w-full bg-red-600 hover:bg-red-700">Verify as Admin</Button>
                  </form>
                  <form action={systemReject} className="flex-1">
                    <input type="hidden" name="payment_id" value={payment.id} />
                    <Button type="submit" variant="outline" className="w-full border-red-200 text-red-600 hover:bg-red-50">Reject</Button>
                  </form>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
