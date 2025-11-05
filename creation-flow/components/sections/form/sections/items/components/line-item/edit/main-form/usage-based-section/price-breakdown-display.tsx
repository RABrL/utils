import { Text } from '@/components/text'
import { formatCurrency, numberFormatter } from '@/utils'
import { UsagePricingCalculationResult } from '@repo/core/types/usage-pricing'

type PriceBreakdownDisplayProps = {
  calculationResult: UsagePricingCalculationResult
  currency?: string
}

export function PriceBreakdownDisplay({
  calculationResult,
  currency
}: PriceBreakdownDisplayProps) {
  const { tiers } = calculationResult

  if (!tiers || tiers.length === 0 || tiers.every((tier) => tier.isAllocated)) {
    return null
  }

  return (
    <div className="mt-2 space-y-1 border-t pt-2">
      <Text
        variant="span"
        className="text-xs font-medium text-muted-foreground"
      >
        Price breakdown:
      </Text>
      {tiers.map((tier, index: number) => {
        if (tier.isAllocated) return null // Skip allocated tier in breakdown

        // Calculate the correct quantity to display
        // When there are allocated units, use overageQuantity for single tier scenarios
        // For multi-tier scenarios, use tier.quantity (it should be correct for those cases)
        const nonAllocatedTiers = tiers.filter((t) => !t.isAllocated)
        const displayQuantity =
          nonAllocatedTiers.length === 1
            ? calculationResult.overageQuantity
            : tier.quantity

        return (
          <div key={index} className="flex justify-between">
            <Text variant="span" className="text-xs text-muted-foreground">
              {numberFormatter(displayQuantity)} units @{' '}
              {formatCurrency(tier.unitPrice, currency, 8)}
              {tier.flatFee != null &&
                tier.flatFee > 0 &&
                ` + ${formatCurrency(tier.flatFee, currency)} fee`}
            </Text>
            <Text variant="span" className="text-xs">
              {formatCurrency(tier.total + (tier.flatFee ?? 0), currency)}
            </Text>
          </div>
        )
      })}
    </div>
  )
}
