import { Text } from '@/components/text'
import { formatCurrency, numberFormatter } from '@/utils'
import { UsagePricingCalculationResult } from '@repo/core/types/usage-pricing'
import { MinimumSpendNotice } from './minimum-spend-notice'
import { PriceBreakdownDisplay } from './price-breakdown-display'

type ResultsDisplayProps = {
  totalQuantity: number
  allocatedUnits?: number
  calculationResult?: UsagePricingCalculationResult
  totalAmount: number
  minimumSpend?: number
  currency?: string
}

export function ResultsDisplay({
  totalQuantity,
  allocatedUnits,
  calculationResult,
  totalAmount,
  minimumSpend,
  currency
}: ResultsDisplayProps) {
  if (totalQuantity <= 0) {
    return null
  }

  const overageQuantity = calculationResult?.overageQuantity ?? 0

  return (
    <div className="rounded-lg border bg-muted p-3">
      <div className="flex justify-between">
        <Text variant="span" className="text-muted-foreground">
          Total usage
        </Text>
        <Text variant="span">{numberFormatter(totalQuantity)} units</Text>
      </div>

      {allocatedUnits && (
        <div className="flex justify-between">
          <Text variant="span" className="text-muted-foreground">
            Allocated
          </Text>
          <Text variant="span" className="text-green-600">
            {numberFormatter(Math.min(totalQuantity, allocatedUnits))}{' '}
            (included)
          </Text>
        </div>
      )}

      {overageQuantity > 0 && (
        <div className="flex justify-between">
          <Text variant="span" className="text-muted-foreground">
            Billable
          </Text>
          <Text variant="span">{numberFormatter(overageQuantity)} units</Text>
        </div>
      )}

      {/* Price breakdown when we have calculation results */}
      {calculationResult && (
        <PriceBreakdownDisplay
          calculationResult={calculationResult}
          currency={currency}
        />
      )}

      {/* Minimum spend notice */}
      {calculationResult && (
        <MinimumSpendNotice
          calculationResult={calculationResult}
          minimumSpend={minimumSpend}
          currency={currency}
        />
      )}

      <div className="mt-2 flex justify-between border-t pt-2">
        <Text variant="span" className="font-medium">
          Total price
        </Text>
        <Text variant="span" className="font-medium text-primary">
          {formatCurrency(totalAmount, currency)}
        </Text>
      </div>
    </div>
  )
}
