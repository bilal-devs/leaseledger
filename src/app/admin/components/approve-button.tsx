'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { CheckCircle2, Loader2 } from 'lucide-react'
import { approveUserAction } from '../actions'
import { useRouter } from 'next/navigation'

export function ApproveButton({ userId }: { userId: string }) {
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleApprove = async () => {
    try {
      setLoading(true)
      await approveUserAction(userId)
      router.refresh()
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Button 
      size="sm" 
      onClick={handleApprove} 
      disabled={loading}
      className="bg-emerald-500 hover:bg-emerald-600 text-white"
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4 mr-2" />}
      {loading ? '' : 'Approve'}
    </Button>
  )
}
