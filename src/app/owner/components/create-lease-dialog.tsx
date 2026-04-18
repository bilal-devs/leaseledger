'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import * as z from "zod"
import { createBrowserClient } from '@supabase/ssr'

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Plus } from 'lucide-react'
import { toast } from 'sonner'

const formSchema = z.object({
  asset_id: z.string().min(1, { message: "Property is required." }),
  tenant_email: z.string().email(),
  monthly_rent: z.string().min(1),
  start_date: z.string().min(1),
})

export function CreateLeaseDialog({ assets, ownerId }: { assets: any[], ownerId: string }) {
  const [open, setOpen] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const router = useRouter()
  const supabase = createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!)

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      asset_id: "",
      tenant_email: "",
      monthly_rent: "",
      start_date: "",
    },
  })

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsUploading(true)
    let agreement_url = null

    if (file) {
      const fileExt = file.name.split('.').pop()
      const fileName = `${ownerId}-${Date.now()}.${fileExt}`

      const { error } = await supabase.storage
        .from('agreements')
        .upload(fileName, file)

      if (error) {
        toast.error('File upload failed', { description: error.message })
        setIsUploading(false)
        return
      }
      
      const { data: { publicUrl } } = supabase.storage.from('agreements').getPublicUrl(fileName)
      agreement_url = publicUrl
    }

    // Call RPC to see if tenant exists
    const { data: tenantId } = await supabase.rpc('get_profile_by_email', { search_email: values.tenant_email })

    const { error: leaseError } = await supabase
      .from('leases')
      .insert({
        owner_id: ownerId,
        asset_id: values.asset_id,
        tenant_id: tenantId || null,
        invite_email: tenantId ? null : values.tenant_email,
        monthly_rent: parseFloat(values.monthly_rent),
        start_date: values.start_date,
        agreement_url,
      })

    if (leaseError) {
      toast.error('Failed to create lease', { description: leaseError.message })
      setIsUploading(false)
      return
    }

    // Update asset to not vacant
    await supabase.from('assets').update({ is_vacant: false }).eq('id', values.asset_id)

    toast.success(tenantId ? 'Lease created successfully!' : `Lease created! Invited ${values.tenant_email}.`)
    setOpen(false)
    form.reset()
    setFile(null)
    setIsUploading(false)
    router.refresh()
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button className="bg-emerald-600 hover:bg-emerald-700">
            <Plus className="mr-2 h-4 w-4" /> Create Lease
          </Button>
        }
      />
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Create New Lease</DialogTitle>
          <DialogDescription>
            Onboard a tenant to one of your vacant properties.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            
            <FormField
              control={form.control}
              name="asset_id"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Select Vacant Property</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a property" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {assets.map((asset) => (
                        <SelectItem key={asset.id} value={asset.id}>{asset.address}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="tenant_email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tenant Email</FormLabel>
                  <FormControl>
                    <Input placeholder="tenant@example.com" type="email" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="monthly_rent"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Monthly Rent ($)</FormLabel>
                    <FormControl>
                      <Input placeholder="1500" type="number" min="0" step="0.01" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="start_date"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Start Date</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormItem>
              <FormLabel>Agreement Upload (PDF)</FormLabel>
              <div className="flex items-center gap-3">
                <Input type="file" accept=".pdf" onChange={(e) => setFile(e.target.files?.[0] || null)} className="cursor-pointer file:text-emerald-700 file:bg-emerald-50 file:border-0 file:mr-4 file:py-1.5 file:px-4 file:h-full file:rounded-md border border-slate-200" />
              </div>
            </FormItem>

            <DialogFooter className="mt-6">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={isUploading || form.formState.isSubmitting} className="bg-emerald-600 hover:bg-emerald-700">
                {isUploading || form.formState.isSubmitting ? 'Creating...' : 'Finalize Lease'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
