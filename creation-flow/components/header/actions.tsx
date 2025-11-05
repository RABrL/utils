'use client'

import { useElementWidthObserver } from '@/hooks/use-element-width-observer'
import { Button } from '@repo/ui/components/base/button'
import { useEffect, useState } from 'react'
import { useInvoiceCreationFlowContext } from '../../provider'

import { Text } from '@/components/text'
import { Invoice } from '@repo/core/api/invoice'
import { formatDateTimeLocal } from '@repo/utils/formatters'
import { useShallow } from 'zustand/shallow'
import { useInvoiceCreationFlowHeaderStore } from '../../store'
import { SendInvoiceButton } from './send-invoice-button'

export function InvoicesCreationFlowHeaderActions({
  invoice
}: {
  invoice?: Invoice
}) {
  const isLoading = useInvoiceCreationFlowContext((state) => state.isLoading)

  const { showPreview, setShowPreview } = useInvoiceCreationFlowHeaderStore(
    useShallow((state) => ({
      showPreview: state.showPreview,
      setShowPreview: state.setShowPreview
    }))
  )
  const [prevShowPreview, setPrevShowPreview] = useState(showPreview)

  const isMobile = useElementWidthObserver({
    elementId: 'header-container',
    maxWidth: 1024
  })

  useEffect(() => {
    if (isMobile) {
      setPrevShowPreview(showPreview)
      setShowPreview(false)
    } else {
      setShowPreview(prevShowPreview)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isMobile, setShowPreview])

  return (
    <div className="flex items-center justify-between gap-3">
      {invoice && (
        <Text
          variant="span"
          className="hidden min-w-[120px] font-normal @[820px]:block"
        >
          {isLoading ? 'Saving...' : 'Saved at '}
          {isLoading
            ? ''
            : formatDateTimeLocal(invoice.updatedAt, {
                dateStyle: 'short',
                timeStyle: 'short'
              })}
        </Text>
      )}
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          className="font-semibold"
          onClick={() => setShowPreview(!showPreview)}
        >
          {showPreview ? 'Hide preview' : 'Show preview'}
        </Button>
        {/* TODO: Remove this button when the create invoice flow is removed */}
        {invoice === undefined ? (
          <Button disabled className="font-semibold">
            Send invoice
          </Button>
        ) : (
          <SendInvoiceButton invoice={invoice} />
        )}
      </div>
      {invoice && (
        <Text
          variant="span"
          className="w-full min-w-[120px] text-end font-normal @[700px]:hidden"
        >
          {isLoading ? 'Saving...' : 'Saved at '}
          {isLoading
            ? ''
            : formatDateTimeLocal(invoice.updatedAt, {
                dateStyle: 'short',
                timeStyle: 'short'
              })}
        </Text>
      )}
    </div>
  )
}
