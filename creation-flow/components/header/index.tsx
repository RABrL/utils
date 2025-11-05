'use client'

import {
  HeaderWrapper,
  HeaderWrapperSkeleton
} from '@/components/header-wrapper'
import { Text } from '@/components/text'
import { InvoiceStatusBadge } from '@/content/invoices/components/invoice-status-badge'
import { Invoice } from '@repo/core/api/invoice'
import { Skeleton } from '@repo/ui/components/base/skeleton'
import { useShallow } from 'zustand/shallow'
import { useInvoiceCreationFlowContext } from '../../provider'
import { InvoiceCreationFlowLoadingBar } from '../loading-bar'
import { InvoicesCreationFlowHeaderActions } from './actions'

export function InvoicesCreationFlowHeader({ invoice }: { invoice?: Invoice }) {
  const { pageMode, setEditState } = useInvoiceCreationFlowContext(
    useShallow((state) => ({
      pageMode: state.pageMode,
      setEditState: state.setEditState
    }))
  )
  const isLoading = useInvoiceCreationFlowContext((state) => state.isLoading)

  return (
    <>
      <HeaderWrapper
        title={
          <div className="flex items-center gap-3">
            <div className="inline-flex overflow-hidden">
              <Text
                variant="h2"
                className="truncate text-lg @[550px]/main:text-xl @[850px]/main:text-2xl"
              >
                {pageMode === 'edit'
                  ? `Edit Invoice ${invoice?.invoiceNumber}`
                  : 'Create Invoice'}
              </Text>
            </div>
            {pageMode === 'edit' && (
              <InvoiceStatusBadge status={invoice?.invoiceStatus ?? 'draft'} />
            )}
          </div>
        }
        hasBackButton={true}
        fallbackHref={
          invoice && pageMode === 'edit'
            ? `/invoices/${invoice.uuid}/preview`
            : '/invoices'
        }
        onBackButtonClick={() => {
          setEditState({ isEditing: false })
        }}
        breakpoint={700}
        actions={
          <InvoicesCreationFlowHeaderActions
            invoice={pageMode === 'create' ? undefined : invoice}
          />
        }
      />
      <InvoiceCreationFlowLoadingBar isLoading={isLoading} />
    </>
  )
}

export function InvoicesCreationFlowHeaderSkeleton() {
  return (
    <HeaderWrapperSkeleton
      hasBackButton
      actions={<Skeleton className="h-9 w-16" />}
    />
  )
}

export function InvoicesCreationFlowHeaderError({
  message
}: {
  message: string
}) {
  return (
    <HeaderWrapper
      title={message}
      hasBackButton
      fallbackHref={`/invoices`}
      className="border-b-0"
    />
  )
}
