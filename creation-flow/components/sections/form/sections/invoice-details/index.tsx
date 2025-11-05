'use client'

import { useInvoiceCreationFlowContext } from '@/content/invoices/creation-flow/provider'
import { Invoice } from '@repo/core/api/invoice'
import { useState } from 'react'
import { SectionBox } from '../components/section-box'
import { InvoiceDetailsSectionEdit } from './components/edit'
import { InvoiceDetailsSectionPreview } from './components/preview'
import { InvoiceDetailsSectionPreviewSkeleton } from './components/preview/skeleton'

export type InvoiceDetailsSectionState = {
  state: 'preview' | 'edit'
  invoice?: Invoice
}

export function InvoiceDetailsSection({ invoice }: { invoice?: Invoice }) {
  const editState = useInvoiceCreationFlowContext((state) => state.editState)
  const [invoiceDetailsState, setInvoiceDetailsState] =
    useState<InvoiceDetailsSectionState>({
      state: 'preview',
      invoice
    })

  const state = invoiceDetailsState.state

  return (
    <SectionBox
      header="Invoice details"
      isFade={editState.isEditing && editState.section !== 'invoiceDetails'}
    >
      {state === 'preview' && (
        <InvoiceDetailsSectionPreview
          setState={setInvoiceDetailsState}
          invoice={invoiceDetailsState.invoice}
        />
      )}
      {state === 'edit' && (
        <InvoiceDetailsSectionEdit
          setState={setInvoiceDetailsState}
          invoice={invoiceDetailsState.invoice}
        />
      )}
    </SectionBox>
  )
}

export function InvoiceDetailsSectionSkeleton() {
  return (
    <SectionBox header="Invoice details" isLoading>
      <InvoiceDetailsSectionPreviewSkeleton />
    </SectionBox>
  )
}
