import { Text } from '@/components/text'
import { useInvoiceCreationFlowContext } from '@/content/invoices/creation-flow/provider'
import { formatCurrency, numberFormatter } from '@/utils'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { InvoiceLineItem } from '@repo/core/api/invoice'
import { Badge } from '@repo/ui/components/base/badge'
import { LoadingBox } from '@repo/ui/components/base/loading-box'
import { Separator } from '@repo/ui/components/base/separator'
import { GripVertical } from '@repo/ui/icons'
import { cn } from '@repo/ui/utils'
import { formatDateRange } from '@repo/utils/formatters'
import { LineItemPreviewActions } from './actions'

export function LineItemPreview({
  lineItem,
  setItemState,
  isDragDisabled = false
}: {
  lineItem: InvoiceLineItem
  setItemState: (state: 'edit' | 'preview') => void
  isDragDisabled?: boolean
}) {
  const editState = useInvoiceCreationFlowContext((state) => state.editState)

  const hasTax = Boolean(lineItem.taxRate && lineItem.taxRate > 0)
  const hasDiscount = Boolean(
    (lineItem.discountAmount && lineItem.discountAmount > 0) ||
      (lineItem.discountPercent && lineItem.discountPercent > 0)
  )

  const currency = lineItem.currency

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({
    id: lineItem.uuid,
    disabled: isDragDisabled
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition: transition || 'transform 200ms ease',
    zIndex: isDragging ? 50 : 1
  }

  const grossAmount = lineItem.unitPrice * lineItem.quantity

  // Convert discount to amount and cap it to the line item amount
  const getDiscount = () => {
    let discountAmount = 0

    if (lineItem.discountAmount) {
      discountAmount = lineItem.discountAmount
    } else if (lineItem.discountPercent) {
      discountAmount = (grossAmount * lineItem.discountPercent) / 100
    }

    // Cap discount to not exceed the subtotal
    return Math.min(discountAmount, grossAmount)
  }

  const servicePeriod = formatDateRange(
    lineItem.serviceStartDate,
    lineItem.serviceEndDate
  )

  return (
    <LoadingBox isLoading={isDragDisabled}>
      <div
        ref={setNodeRef}
        style={style}
        {...attributes}
        {...listeners}
        className={cn(
          'group relative z-0 rounded-md transition-colors',
          isDragging &&
            'border border-primary/50 bg-primary/5 px-4 pt-4 shadow-lg',
          !isDragDisabled && 'cursor-grab hover:cursor-grab',
          isDragging && 'cursor-grabbing',
          isDragDisabled && 'cursor-not-allowed'
        )}
        aria-label="Drag to reorder line item"
      >
        <div className="group relative flex items-start justify-between gap-3">
          {/* Grip icon */}
          <div
            className={cn(
              'absolute -left-5 top-1/2 z-10 -translate-y-1/2 cursor-grab text-gray-400 opacity-100 transition-all duration-200 group-hover:text-primary @[650px]:-left-7',
              editState.isEditing && 'invisible opacity-0'
            )}
          >
            <GripVertical
              className={cn('size-4', isDragging && 'text-primary')}
            />
          </div>

          {/* Line item details */}
          <div className="flex max-w-[400px] flex-col gap-1">
            <div>
              <Text variant="span" className="inline-flex items-center">
                {lineItem.name} | x {numberFormatter(lineItem.quantity)}
                <Badge variant="custom" className={cn('ml-2')}>
                  {lineItem.priceType}
                </Badge>
              </Text>

              {servicePeriod.hasData && (
                <div className="flex gap-1">
                  <Text
                    variant="span"
                    className="text-xs text-muted-foreground"
                  >
                    Service period:
                  </Text>
                  <Text
                    variant="span"
                    className="text-xs text-muted-foreground"
                  >
                    {servicePeriod.display}
                  </Text>
                </div>
              )}
            </div>

            <Text variant="p" className="text-xs text-muted-foreground">
              {lineItem.description}
            </Text>
          </div>

          <div className="flex flex-col items-end gap-2">
            <div className="flex items-center gap-2">
              {/* Line item amount */}
              <Text variant="span">
                {formatCurrency(grossAmount, currency)}
              </Text>

              {/* Line item actions */}
              <LineItemPreviewActions
                lineItem={lineItem}
                setItemState={setItemState}
              />
            </div>

            {/* Line item tax and discount */}
            {(hasTax || hasDiscount) && (
              <div className="flex flex-col items-end gap-1">
                {hasDiscount && (
                  <Text
                    variant="span"
                    className="whitespace-nowrap rounded-md border bg-muted px-[6px] py-[1px] text-xs text-muted-foreground"
                  >
                    {formatCurrency(getDiscount(), currency)} off
                  </Text>
                )}
                {hasTax && (
                  <Text
                    variant="span"
                    className="whitespace-nowrap rounded-md border bg-muted px-[6px] py-[1px] text-xs text-muted-foreground"
                  >
                    {`${lineItem.taxRate}%`} tax
                  </Text>
                )}
              </div>
            )}
          </div>
        </div>

        <Separator className="mt-5" />
      </div>
    </LoadingBox>
  )
}
