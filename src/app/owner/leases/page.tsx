import { createClient } from '@/utils/supabase/server'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { CreateLeaseDialog } from '../components/create-lease-dialog'

export default async function OwnerLeasesPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) return null

  // Get assets to pass to dialog
  const { data: assets } = await supabase.from('assets').select('*').eq('owner_id', user.id).eq('is_vacant', true)
  
  const { data: leases } = await supabase
    .from('leases')
    .select('*, assets(*), profiles(*)')
    .eq('owner_id', user.id)
    .order('start_date', { ascending: false })

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Active Leases</h1>
          <p className="text-slate-500">Manage tenants and rental agreements.</p>
        </div>
        <CreateLeaseDialog assets={assets || []} ownerId={user.id} />
      </div>

      {(!leases || leases.length === 0) ? (
        <div className="text-center py-20 bg-white rounded-xl border border-dashed border-slate-300">
          <p className="text-slate-500">No active leases found. Build a new lease to invite a tenant!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {leases?.map((lease: any) => (
            <Card key={lease.id}>
              <CardHeader className="pb-3 border-b border-slate-100 bg-slate-50/50">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-lg">{lease.assets?.address || 'Unknown Property'}</CardTitle>
                    <CardDescription className="mt-1">
                      Tenant: {lease.profiles?.email || lease.profiles?.full_name || lease.invite_email || 'Pending Invite'}
                    </CardDescription>
                  </div>
                  <Badge className="bg-emerald-500 font-medium">
                    Active
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="pt-4 grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-slate-500 text-xs uppercase tracking-wide">Monthly Rent</p>
                  <p className="font-medium text-slate-900">${lease.monthly_rent}</p>
                </div>
                <div>
                  <p className="text-slate-500 text-xs uppercase tracking-wide">Start Date</p>
                  <p className="font-medium text-slate-900">{lease.start_date}</p>
                </div>
                {lease.agreement_url && (
                  <div className="col-span-2 mt-2">
                    <a href={lease.agreement_url} target="_blank" rel="noreferrer" className="text-emerald-600 hover:text-emerald-700 underline text-sm font-medium">
                      View PDF Agreement
                    </a>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
