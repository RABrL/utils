import { Text } from '@/components/text'
import { TextButton } from '@/content/invoices/creation-flow/components/text-button'
import { useInvoiceCreationFlowContext } from '@/content/invoices/creation-flow/provider'
import { formatCurrency } from '@/utils'
import { InvoiceLineItem } from '@repo/core/api/invoice'
import { FadeBox } from '@repo/ui/components/base/fade-box'
import { Separator } from '@repo/ui/components/base/separator'
import { useInvoiceItemsSectionStore } from '../store'

export function InvoiceItemsSectionBreakdown({
  lineItems,
  currency
}: {
  lineItems: InvoiceLineItem[]
  currency?: string
}) {
  const editState = useInvoiceCreationFlowContext((state) => state.editState)
  const setDraftItem = useInvoiceItemsSectionStore(
    (state) => state.setDraftItem
  )

  const subtotal = lineItems.reduce((acc, lineItem) => {
    const grossAmount = lineItem.unitPrice * lineItem.quantity
    return acc + grossAmount
  }, 0)

  const { discount, tax } = lineItems.reduce(
    (acc, lineItem) => {
      const grossAmount = lineItem.unitPrice * lineItem.quantity

      let discountAmount = 0
      let taxAmount = 0
      if (lineItem.discountAmount) {
        discountAmount = lineItem.discountAmount
      } else if (lineItem.discountPercent) {
        discountAmount = (grossAmount * lineItem.discountPercent) / 100
      }

      if (lineItem.taxAmount) {
        taxAmount = lineItem.taxAmount
      } else if (lineItem.taxRate) {
        taxAmount = ((grossAmount - discountAmount) * lineItem.taxRate) / 100
      }

      return {
        discount: acc.discount + discountAmount,
        tax: acc.tax + taxAmount
      }
    },
    { discount: 0, tax: 0 }
  )

  const total = subtotal - discount + tax

  return (
    <FadeBox isFade={editState.isEditing}>
      <div className="flex flex-col gap-6 @[767px]:flex-row @[767px]:gap-0">
        <div className="w-full flex-auto shrink-0 @[767px]:w-2/5 @[767px]:grow-0">
          <TextButton
            onClick={() => {
              setDraftItem({
                state: 'select'
              })
            }}
          >
            Add item
          </TextButton>
        </div>
        <div className="w-full flex-auto shrink-0 @[767px]:w-3/5 @[767px]:grow-0">
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-3">
              <Text variant="span">Subtotal:</Text>
              <Text variant="span">{formatCurrency(subtotal, currency)}</Text>
            </div>

            {discount > 0 && (
              <div className="flex items-center justify-between gap-3">
                <Text variant="span">Discount:</Text>
                <Text variant="span">
                  -{formatCurrency(discount, currency)}
                </Text>
              </div>
            )}

            <div className="flex items-center justify-between gap-3">
              <Text variant="span">Tax:</Text>
              <Text variant="span">{formatCurrency(tax, currency)}</Text>
            </div>

            <Separator />

            <div className="flex items-center justify-between gap-3">
              <Text variant="span">Total:</Text>
              <Text variant="span">{formatCurrency(total, currency)}</Text>
            </div>
          </div>
        </div>
      </div>
    </FadeBox>
  )
}
