import { Text } from '@/components/text'
import { formatCurrency, numberFormatter } from '@/utils'
import { PricingSchemaOutput } from '@repo/core/api/entitlements'
import {
  PRICING_SCHEMA_TYPE,
  TIERED_PRICING_TYPE
} from '@repo/core/schemas/entitlements'
import { Badge } from '@repo/ui/components/base/badge'
import { cn } from '@repo/ui/utils'
import { ucfirst } from '@repo/utils/string'
import { AllocatedUnitsDisplay } from './allocated-units-display'

type TierBasedPricingDisplayProps = {
  schema: PricingSchemaOutput
  currency?: string
  currentQuantity: number
  allocatedUnits?: number
  overageQuantity?: number
}

export function TierBasedPricingDisplay({
  schema,
  currency,
  currentQuantity,
  allocatedUnits,
  overageQuantity
}: TierBasedPricingDisplayProps) {
  const { tierMode, schemaType, schemaJson } = schema

  return (
    <div className="rounded-lg border bg-muted p-3">
      <div className="mb-2 flex items-center justify-between">
        <Text variant="span">Pricing model</Text>
        <Badge variant="info">
          {schemaType === PRICING_SCHEMA_TYPE.TIER_BASED && tierMode
            ? `${ucfirst(tierMode)} tiers`
            : schemaType === PRICING_SCHEMA_TYPE.UNIT_BASED
              ? 'Unit-based'
              : 'Tier-based'}
        </Badge>
      </div>

      {/* Show tier structure for tier-based */}
      {schemaType === PRICING_SCHEMA_TYPE.TIER_BASED && schemaJson && (
        <div>
          {schemaJson.map(
            (
              tier: {
                min: number
                max?: number | null
                unitPrice?: number | null
                flatFee?: number | null
              },
              index: number
            ) => {
              // Determine if this tier is active based on tier mode and quantity
              const tierMin = tier.min || 0
              const tierMax = tier.max
              const flatFee = tier.flatFee ?? 0

              let isActiveTier = false

              if (tierMode === TIERED_PRICING_TYPE.GRADUATED) {
                // Use overage quantity for calculations when available, otherwise use current quantity
                const quantityForCalculation =
                  overageQuantity ?? currentQuantity
                // Graduated: Mark tier as active if any units fall within this tier range
                // This means: tierMin <= currentQuantity (quantity reaches or exceeds this tier)
                isActiveTier =
                  quantityForCalculation > 0 &&
                  tierMin <= quantityForCalculation
              } else {
                // Volume: Mark tier as active if the total quantity falls within this tier range
                isActiveTier =
                  currentQuantity > 0 &&
                  tierMin <= currentQuantity &&
                  (tierMax === null ||
                    tierMax === undefined ||
                    currentQuantity <= tierMax)
              }

              return (
                <div
                  key={index}
                  className={cn(
                    'flex flex-col rounded-md border p-2 transition-colors',
                    isActiveTier
                      ? 'border-primary bg-primary/5'
                      : 'border-transparent',
                    isActiveTier && index > 0 && 'mt-1'
                  )}
                >
                  <div className="flex justify-between text-sm">
                    <Text
                      variant="span"
                      className={`${
                        isActiveTier
                          ? 'font-medium text-primary'
                          : 'text-muted-foreground'
                      }`}
                    >
                      {numberFormatter(tier.min || 0)} - {tier.max || '∞'} units{' '}
                      {isActiveTier && '(active)'}
                    </Text>
                    <Text
                      variant="span"
                      className={isActiveTier ? 'font-medium' : ''}
                    >
                      {formatCurrency(tier.unitPrice || 0, currency, 8)} per
                      unit
                    </Text>
                  </div>
                  {flatFee > 0 && (
                    <div className="flex justify-between">
                      <Text
                        variant="span"
                        className="text-xs text-muted-foreground"
                      >
                        Flat fee
                      </Text>
                      <Text
                        variant="span"
                        className={`text-xs ${
                          isActiveTier
                            ? 'font-medium text-primary'
                            : 'text-muted-foreground'
                        }`}
                      >
                        {formatCurrency(flatFee, currency)}
                      </Text>
                    </div>
                  )}
                </div>
              )
            }
          )}
        </div>
      )}

      {/* Show allocated units if any */}
      {allocatedUnits && (
        <div className="mt-2 border-t pt-2">
          <AllocatedUnitsDisplay allocatedUnits={allocatedUnits} />
        </div>
      )}
    </div>
  )
}
