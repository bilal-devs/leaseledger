// d:\LeaseLedger_Project_Pack\lease-ledger\src\app\owner\page.tsx
import { createClient } from '@/utils/supabase/server'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { MapPin, TrendingUp } from 'lucide-react'
import { AddAssetDialog } from './components/add-asset-dialog'
import { PaymentChart } from '@/components/payment-chart'

export default async function OwnerAssetsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) return null

  const { data: assets } = await supabase
    .from('assets')
    .select('*')
    .eq('owner_id', user.id)
    .order('created_at', { ascending: false })

  const { data: payments } = await supabase
    .from('payments')
    .select('amount, due_date, status, leases!inner(owner_id)')
    .eq('leases.owner_id', user.id)
    .eq('status', 'VERIFIED')

  const chartData = payments ? Object.values(payments.reduce((acc: any, p: any) => {
    const month = new Date(p.due_date).toLocaleString('default', { month: 'short' })
    if (!acc[month]) acc[month] = { month, amount: 0 }
    acc[month].amount += Number(p.amount)
    return acc
  }, {})).reverse() as any : []

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Portfolio Overview</h1>
          <p className="text-slate-500">Manage your assets and track your monthly income.</p>
        </div>
        <AddAssetDialog ownerId={user.id} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <PaymentChart 
            title="Monthly Income" 
            description="Total verified rent collected across all properties."
            data={chartData.length > 0 ? chartData : [{ month: 'Oct', amount: 0 }, { month: 'Nov', amount: 0 }, { month: 'Dec', amount: 0 }]} 
          />
        </div>
        
        <Card className="bg-emerald-600 text-white h-full flex flex-col justify-center p-6 text-center">
          <TrendingUp className="h-10 w-10 mx-auto mb-4 opacity-80" />
          <p className="text-emerald-100 text-sm uppercase tracking-widest font-semibold">Total Revenue</p>
          <div className="text-4xl font-extrabold mt-2">
            ${payments?.reduce((sum, p) => sum + Number(p.amount), 0).toLocaleString()}
          </div>
          <p className="text-emerald-100 text-xs mt-4">Calculated from all verified historical payments.</p>
        </Card>
      </div>

      <div>
        <h2 className="text-xl font-bold text-slate-900 mb-4">Properties</h2>
        {(!assets || assets.length === 0) ? (
          <div className="text-center py-20 bg-white rounded-xl border border-dashed border-slate-300">
            <p className="text-slate-500">No assets found. Add your first property!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {assets?.map((asset: any) => (
              <Card key={asset.id} className="overflow-hidden hover:shadow-md transition-shadow">
                <CardHeader className="pb-4 border-b border-slate-100 bg-slate-50/50">
                  <div className="flex justify-between items-start">
                    <CardTitle className="text-lg font-semibold truncate pr-2">{asset.address}</CardTitle>
                    <Badge variant={asset.is_vacant ? 'destructive' : 'default'} className={asset.is_vacant ? 'bg-amber-500 mt-1' : 'bg-emerald-500 mt-1'}>
                      {asset.is_vacant ? 'Vacant' : 'Occupied'}
                    </Badge>
                  </div>
                  <CardDescription className="flex items-center gap-1 mt-2 text-slate-500">
                    <MapPin className="h-3.5 w-3.5" /> {asset.address}
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-4">
                  <p className="text-sm text-slate-600 line-clamp-2">{asset.description || 'No description provided.'}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
