import { Text } from '@/components/text'
import { formatCurrency, numberFormatter } from '@/utils'

type LineItemEditHeaderProps = {
  unitPrice: number
  quantity: number
  currency?: string
}

export function LineItemEditHeader({
  unitPrice,
  quantity,
  currency
}: LineItemEditHeaderProps) {
  return (
    <div className="flex flex-auto shrink-0 items-center justify-between">
      <Text variant="span" className="text-base font-semibold">
        Item details
      </Text>
      <Text variant="span">
        {formatCurrency(unitPrice, currency, 8)} x {numberFormatter(quantity)} ={' '}
        {formatCurrency(unitPrice * quantity, currency)}
      </Text>
    </div>
  )
}
