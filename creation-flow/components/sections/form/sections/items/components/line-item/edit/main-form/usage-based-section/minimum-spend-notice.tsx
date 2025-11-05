import { Text } from '@/components/text'
import { formatCurrency } from '@/utils'
import { UsagePricingCalculationResult } from '@repo/core/types/usage-pricing'

type MinimumSpendNoticeProps = {
  calculationResult: UsagePricingCalculationResult
  minimumSpend?: number
  currency?: string
}

export function MinimumSpendNotice({
  calculationResult,
  minimumSpend,
  currency
}: MinimumSpendNoticeProps) {
  const { isMinimumSpendMet } = calculationResult

  if (isMinimumSpendMet || !minimumSpend) {
    return null
  }

  return (
    <div className="mt-2 border-t pt-2">
      <div className="flex justify-between">
        <Text variant="span" className="text-xs text-orange-600">
          Minimum spend applied
        </Text>
        <Text variant="span" className="text-xs text-orange-600">
          {formatCurrency(minimumSpend, currency)}
        </Text>
      </div>
    </div>
  )
}
