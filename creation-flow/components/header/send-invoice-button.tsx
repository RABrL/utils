'use client'

import { useSendInvoice } from '@/content/invoices/hooks/use-send-invoice'
import { Invoice } from '@repo/core/api/invoice'
import { Button } from '@repo/ui/components/base/button'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { useInvoiceCreationFlowContext } from '../../provider'

export function SendInvoiceButton({ invoice }: { invoice: Invoice }) {
  const router = useRouter()
  const setIsLoading = useInvoiceCreationFlowContext(
    (state) => state.setIsLoading
  )

  const {
    handleSendInvoice,
    handleResendInvoice,
    isPending,
    isSentInvoice,
    ConfirmSendInvoiceDialog
  } = useSendInvoice({
    invoice,
    onInvoiceSent: () => {
      router.push(`/invoices/${invoice.uuid}/preview`)
    }
  })

  useEffect(() => {
    setIsLoading(isPending)
  }, [isPending, setIsLoading])

  return (
    <>
      <Button
        disabled={isPending}
        className="font-semibold"
        onClick={isSentInvoice ? handleResendInvoice : handleSendInvoice}
      >
        {isSentInvoice ? 'Resend' : 'Send'} invoice
      </Button>
      <ConfirmSendInvoiceDialog />
    </>
  )
}
