import { useInvoiceCreationFlowContext } from '@/content/invoices/creation-flow/provider'
import { PlanItem } from '@repo/core/api/entitlements'
import { Invoice } from '@repo/core/api/invoice'
import { FadeBox } from '@repo/ui/components/base/fade-box'
import { Separator } from '@repo/ui/components/base/separator'
import { useShallow } from 'zustand/shallow'
import { useInvoiceItemsSectionStore } from '../../store'
import { InvoiceItemsSectionSelector } from '../line-item-selector'
import { LineItemEdit } from './edit'

export function InvoiceItemsSectionLineItemDraft({
  planItems,
  invoice
}: {
  planItems: PlanItem[]
  invoice: Invoice
}) {
  const { draftItem, setDraftItem } = useInvoiceItemsSectionStore(
    useShallow((state) => ({
      draftItem: state.draftItem,
      setDraftItem: state.setDraftItem
    }))
  )
  const editState = useInvoiceCreationFlowContext((state) => state.editState)

  // this is to delete the draft item if the user close page
  if (!editState.isEditing && draftItem && draftItem.state !== 'select')
    setDraftItem(null)

  if (!draftItem) return

  const state = draftItem.state

  return (
    <FadeBox>
      {state === 'select' && (
        <div className="mt-5">
          <InvoiceItemsSectionSelector
            planItems={planItems}
            invoice={invoice}
            isDraftMode
            autoFocus
          />
          <Separator className="mt-5" />
        </div>
      )}
      {state === 'edit' && (
        <LineItemEdit
          lineItem={draftItem.item}
          mode="draft"
          invoiceUuid={invoice.uuid}
        />
      )}
    </FadeBox>
  )
}
