'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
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
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { UploadCloud } from 'lucide-react'
import { toast } from 'sonner'

export function SubmitRentDialog({ leaseId, userId, amount }: { leaseId: string, userId: string, amount: string }) {
  const [open, setOpen] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const [dueDate, setDueDate] = useState<string>('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const router = useRouter()
  const supabase = createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!file) {
      toast.error('Please select an image to upload.')
      return
    }
    if (!dueDate) {
      toast.error('Please select the due date for this payment.')
      return
    }

    setIsSubmitting(true)

    const fileExt = file.name.split('.').pop()
    const fileName = `${userId}-${Date.now()}.${fileExt}`

    const { error: uploadError } = await supabase.storage
      .from('receipts')
      .upload(fileName, file)

    if (uploadError) {
      toast.error('Failed to upload proof', { description: uploadError.message })
      setIsSubmitting(false)
      return
    }

    const { data: { publicUrl } } = supabase.storage.from('receipts').getPublicUrl(fileName)

    const { error: insertError } = await supabase
      .from('payments')
      .insert({
        lease_id: leaseId,
        amount: parseFloat(amount),
        due_date: dueDate,
        status: 'SUBMITTED',
        proof_url: publicUrl,
      })

    if (insertError) {
      toast.error('Failed to submit rent', { description: insertError.message })
      setIsSubmitting(false)
      return
    }

    toast.success('Rent submitted successfully!', { description: "The owner will verify it shortly." })
    setOpen(false)
    setFile(null)
    setDueDate('')
    setIsSubmitting(false)
    router.refresh()
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button className="w-full bg-emerald-500 hover:bg-emerald-600 font-medium text-white shadow-md transition-all hover:shadow-lg">
            <UploadCloud className="mr-2 h-5 w-5" /> Submit Rent
          </Button>
        }
      />
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Submit Rent Payment</DialogTitle>
          <DialogDescription>
            Upload a screenshot or photo of your payment receipt (e.g., Zelle, Bank Transfer, Check).
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6 pt-4">
          <div className="space-y-2">
            <Label htmlFor="dueDate">Rent Period / Due Date</Label>
            <Input 
              id="dueDate"
              type="date" 
              required
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="receipt">Payment Receipt Image</Label>
            <Input 
              id="receipt"
              type="file" 
              accept="image/*" 
              required
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="cursor-pointer file:text-emerald-700 file:bg-emerald-50 file:border-0 file:mr-4 file:py-1 file:px-3 file:rounded-md border border-slate-200"
            />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={isSubmitting} className="bg-emerald-600 hover:bg-emerald-700">
              {isSubmitting ? 'Submitting...' : 'Submit Payment'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
