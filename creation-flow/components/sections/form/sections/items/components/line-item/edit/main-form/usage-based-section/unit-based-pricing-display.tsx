import { Text } from '@/components/text'
import { formatCurrency } from '@/utils'

type UnitBasedPricingDisplayProps = {
  unitPrice: number
  currency?: string
}

export function UnitBasedPricingDisplay({
  unitPrice,
  currency
}: UnitBasedPricingDisplayProps) {
  return (
    <div className="flex justify-between text-sm">
      <Text variant="span" className="text-muted-foreground">
        Unit price
      </Text>
      <Text variant="span">{formatCurrency(unitPrice, currency, 8)}</Text>
    </div>
  )
}
