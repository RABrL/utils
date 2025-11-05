import { useInvoiceCreationFlowContext } from '@/content/invoices/creation-flow/provider'
import { Invoice, InvoiceLineItem } from '@repo/core/api/invoice'
import { FadeBox } from '@repo/ui/components/base/fade-box'
import { useState } from 'react'
import { LineItemEdit } from './edit'
import { LineItemPreview } from './preview'

export function InvoiceItemsSectionLineItem({
  lineItem,
  invoice
}: {
  lineItem: InvoiceLineItem
  invoice: Invoice
}) {
  const editState = useInvoiceCreationFlowContext((state) => state.editState)
  const isDragging = useInvoiceCreationFlowContext((state) => state.isDragging)
  const [itemState, setItemState] = useState<'preview' | 'edit'>('preview')

  return (
    <FadeBox isFade={editState.isEditing && itemState !== 'edit'}>
      {itemState === 'preview' && (
        <LineItemPreview
          lineItem={lineItem}
          setItemState={setItemState}
          isDragDisabled={isDragging}
        />
      )}
      {itemState === 'edit' && (
        <LineItemEdit
          lineItem={lineItem}
          mode="real"
          setItemState={setItemState}
          invoiceUuid={invoice.uuid}
        />
      )}
    </FadeBox>
  )
}
