import { createClient } from '@/utils/supabase/server'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Users, Building2, Receipt, ShieldCheck, UserCheck } from 'lucide-react'
import { ApproveButton } from './components/approve-button'
import { Badge } from '@/components/ui/badge'

export default async function AdminDashboard() {
  const supabase = await createClient()

  const [
    { count: ownersCount },
    { count: tenantsCount },
    { count: assetsCount },
    { count: pendingPaymentsCount }
  ] = await Promise.all([
    supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'OWNER'),
    supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'TENANT'),
    supabase.from('assets').select('*', { count: 'exact', head: true }),
    supabase.from('payments').select('*', { count: 'exact', head: true }).eq('status', 'SUBMITTED')
  ])

  const { data: recentAssets } = await supabase.from('assets').select('*, profiles(full_name)').order('created_at', { ascending: false }).limit(5)
  const { data: unapprovedUsers } = await supabase.from('profiles').select('*').eq('is_approved', false).order('created_at', { ascending: false }).limit(10)

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">System Overview</h1>
        <p className="text-slate-500">Monitoring all platform metrics and activities.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="border-l-4 border-l-blue-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Owners</CardTitle>
            <Users className="h-4 w-4 text-slate-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{ownersCount || 0}</div>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-emerald-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Tenants</CardTitle>
            <Users className="h-4 w-4 text-slate-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{tenantsCount || 0}</div>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-amber-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Managed Assets</CardTitle>
            <Building2 className="h-4 w-4 text-slate-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{assetsCount || 0}</div>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-red-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Verifications</CardTitle>
            <ShieldCheck className="h-4 w-4 text-slate-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingPaymentsCount || 0}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><UserCheck className="h-5 w-5 text-emerald-500" /> Pending Approvals</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {unapprovedUsers?.map((u: any) => (
                <div key={u.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 font-bold text-xs uppercase">
                      {u.full_name?.charAt(0) || u.email.charAt(0)}
                    </div>
                    <div>
                      <p className="text-sm font-medium flex items-center gap-2">
                        {u.full_name || 'No Name'} 
                        <Badge variant="outline" className="text-[10px] uppercase">{u.role}</Badge>
                      </p>
                      <p className="text-xs text-slate-500">{u.email}</p>
                    </div>
                  </div>
                  <ApproveButton userId={u.id} />
                </div>
              ))}
              {(!unapprovedUsers || unapprovedUsers.length === 0) && <p className="text-sm text-slate-400">All users have been approved.</p>}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Global Assets Monitor</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentAssets?.map((asset: any) => (
                <div key={asset.id} className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                  <p className="text-sm font-medium truncate">{asset.address}</p>
                  <p className="text-xs text-slate-500 mt-1">Managed by: {asset.profiles?.full_name || 'System'}</p>
                </div>
              ))}
              {(!recentAssets || recentAssets.length === 0) && <p className="text-sm text-slate-400">No assets found.</p>}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
