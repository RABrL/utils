import { InvoiceLineItem } from '@repo/core/api/invoice'
import { create } from 'zustand'
import { LineItemDraft } from './shared'

type InvoiceLineItemDraft =
  | {
      item: LineItemDraft
      state: 'edit'
    }
  | {
      item?: never
      state: 'select'
    }

type InvoiceItemsSectionState = {
  draftItem: InvoiceLineItemDraft | null
  lineItems: InvoiceLineItem[]
  setDraftItem: (draftItem: InvoiceLineItemDraft | null) => void
  setLineItems: (lineItems: InvoiceLineItem[]) => void
}

export const useInvoiceItemsSectionStore = create<InvoiceItemsSectionState>(
  (set) => ({
    draftItem: null,
    lineItems: [],
    setDraftItem: (draftItem) => set({ draftItem }),
    setLineItems: (lineItems) => set({ lineItems })
  })
)
