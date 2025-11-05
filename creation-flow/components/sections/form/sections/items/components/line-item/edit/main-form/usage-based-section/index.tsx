import { getPlanItemPriceDetail } from '@/actions/entitlements'
import { Text } from '@/components/text'
import { LineItemDraft } from '@/content/invoices/creation-flow/components/sections/form/sections/items/shared'
import { TextButton } from '@/content/invoices/creation-flow/components/text-button'
import { PlanItemPrice } from '@repo/core/api/entitlements'
import { InvoiceLineItem } from '@repo/core/api/invoice'
import {
  PRICING_SCHEMA_TYPE,
  TIERED_PRICING_TYPE
} from '@repo/core/schemas/entitlements'
import { calculateUsagePricingWithData } from '@repo/core/services/usage-pricing-api'
import {
  hasValidPricingSchemaData,
  isUsageBasedPlanItem,
  normalizePlanItemPriceData
} from '@repo/core/services/usage-pricing-helpers'
import { UsagePricingCalculationResult } from '@repo/core/types/usage-pricing'
import { LoadingBox } from '@repo/ui/components/base/loading-box'
import { Skeleton } from '@repo/ui/components/base/skeleton'
import { toast } from '@repo/ui/hooks/use-toast'
import { AlertCircle, Calculator } from '@repo/ui/icons'
import { useCallback, useEffect, useState, useTransition } from 'react'
import { UseFormReturn } from 'react-hook-form'
import { LineItemFormValues } from '../..'
import { AllocatedUnitsDisplay } from './allocated-units-display'
import { ResultsDisplay } from './results-display'
import { TierBasedPricingDisplay } from './tier-based-pricing-display'
import { UnitBasedPricingDisplay } from './unit-based-pricing-display'

type UsageBasedSectionProps = {
  lineItem: InvoiceLineItem | LineItemDraft
  form: UseFormReturn<LineItemFormValues>
  showManualPricing: boolean
  setShowManualPricing: (showManualPricing: boolean) => void
}

export function UsageBasedSection({
  lineItem,
  form,
  showManualPricing,
  setShowManualPricing
}: UsageBasedSectionProps) {
  const [isPending, startTransition] = useTransition()
  const [planItemPrice, setPlanItemPrice] = useState<PlanItemPrice | null>(null)
  const [calculationResult, setCalculationResult] = useState<
    UsagePricingCalculationResult | undefined
  >(undefined)

  const currency = lineItem.currency
  const { watch, setValue } = form

  const fetchPlanItemPrice = useCallback(() => {
    startTransition(async () => {
      if (!lineItem.planItemPrice) return

      const [error, planItemPriceData] = await getPlanItemPriceDetail(
        lineItem.planItemPrice
      )
      if (error) {
        toast({
          title: 'Error fetching plan item price',
          description: error.message,
          variant: 'destructive'
        })
        return
      }

      setPlanItemPrice(planItemPriceData)
    })
  }, [lineItem.planItemPrice])

  useEffect(() => {
    fetchPlanItemPrice()
  }, [fetchPlanItemPrice])

  // Check if this plan item supports usage-based pricing
  const supportsUsagePricing =
    planItemPrice &&
    isUsageBasedPlanItem(planItemPrice) &&
    hasValidPricingSchemaData(planItemPrice)

  const hasInvalidUsagePricing =
    planItemPrice &&
    isUsageBasedPlanItem(planItemPrice) &&
    !hasValidPricingSchemaData(planItemPrice)

  // Calculate total when usage quantity changes
  const calculateUsagePrice = useCallback(
    async (usageQuantity: number) => {
      try {
        if (!planItemPrice?.pricingSchema) return

        const result = await calculateUsagePricingWithData(
          {
            usageQuantity: usageQuantity,
            planItemPriceId: planItemPrice.uuid
          },
          normalizePlanItemPriceData(planItemPrice)
        )
        // Update form values
        const newUnitPrice =
          result.overageQuantity > 0
            ? result.totalPrice / result.overageQuantity
            : (planItemPrice.pricingSchema?.unitPrice ?? 0)

        // Store the billable quantity (overage only, or full amount if no allocated units)
        setValue('quantity', result.overageQuantity)
        setValue('unitPrice', newUnitPrice)
        setValue('amount', result.totalPrice)

        // Store calculation result for display
        setCalculationResult(result)
      } catch (err) {
        toast({
          title: 'Error calculating usage price',
          description:
            err instanceof Error ? err.message : 'Calculation failed',
          variant: 'destructive'
        })
      }
    },
    [planItemPrice, setValue]
  )

  // Watch for quantity changes and recalculate price
  const totalQuantity = watch('totalQuantity') ?? 0
  const quantity = watch('quantity') ?? 0
  useEffect(() => {
    if (showManualPricing) {
      setValue('totalQuantity', quantity)
    }
    if (totalQuantity >= 0 && supportsUsagePricing && !showManualPricing) {
      calculateUsagePrice(totalQuantity)
    }
  }, [
    quantity,
    totalQuantity,
    supportsUsagePricing,
    showManualPricing,
    calculateUsagePrice
  ])

  const Header = () => {
    return (
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Calculator className="size-4 text-primary" />
          <Text variant="span">Usage-based pricing</Text>
        </div>
        <TextButton
          onClick={() => {
            // We are going to manual pricing, so we need to set the quantity to the total quantity
            setShowManualPricing(true)
            setValue('quantity', totalQuantity)
          }}
          className="text-xs"
        >
          Use manual pricing
        </TextButton>
      </div>
    )
  }

  if (isPending || !planItemPrice) {
    return (
      <div className="w-full">
        <LoadingBox isLoading>
          {/* Header Skeleton */}
          <div className="w-full space-y-2">
            <Header />
            {/* Pricing Schema Info Skeleton */}
            <Skeleton className="h-20 border p-3"></Skeleton>
          </div>
        </LoadingBox>
      </div>
    )
  }

  // Don't show anything if not usage-based
  if (!isUsageBasedPlanItem(planItemPrice)) {
    return null
  }

  // Show warning for invalid pricing schema
  if (hasInvalidUsagePricing) {
    return (
      <div className="flex items-center justify-between">
        <AlertCircle className="mr-2 size-3 shrink-0 text-orange-700/80" />
        <Text variant="span" className="text-xs text-muted-foreground">
          <strong>Usage pricing configuration missing:</strong> This item is
          marked as usage-based but does not have a valid pricing schema.
        </Text>
      </div>
    )
  }

  // Show manual pricing override warning
  if (showManualPricing && supportsUsagePricing) {
    return (
      <div className="flex items-center justify-between">
        <AlertCircle className="mr-2 size-3 shrink-0 text-orange-700/80" />
        <Text variant="span" className="text-xs text-muted-foreground">
          This item supports usage-based pricing but manual pricing is active.{' '}
          <TextButton
            className="text-xs"
            onClick={() => setShowManualPricing(false)}
          >
            Use smart usage pricing
          </TextButton>
        </Text>
      </div>
    )
  }

  // Show usage calculator if supports usage pricing and not manual override
  if (supportsUsagePricing && !showManualPricing) {
    const schema = planItemPrice.pricingSchema!
    const tierMode = schema.tierMode
    const schemaType = schema.schemaType

    return (
      <div className="w-full space-y-2">
        {/* Header */}
        <Header />

        {/* Pricing Schema Info */}
        {schemaType === PRICING_SCHEMA_TYPE.TIER_BASED ? (
          <TierBasedPricingDisplay
            schema={schema}
            currency={currency}
            currentQuantity={totalQuantity}
            allocatedUnits={planItemPrice.allocatedUnits || undefined}
            overageQuantity={calculationResult?.overageQuantity || undefined}
          />
        ) : (
          <div className="rounded-lg border bg-muted p-3">
            {schemaType === PRICING_SCHEMA_TYPE.UNIT_BASED &&
              schema.unitPrice != null && (
                <UnitBasedPricingDisplay
                  unitPrice={schema.unitPrice}
                  currency={currency}
                />
              )}

            {/* Show allocated units if any */}
            {planItemPrice.allocatedUnits != null && (
              <AllocatedUnitsDisplay
                allocatedUnits={planItemPrice.allocatedUnits}
              />
            )}
          </div>
        )}

        {/* Accuracy Warning */}
        {tierMode === TIERED_PRICING_TYPE.CUMULATIVE && (
          <div className="flex items-center justify-between">
            <AlertCircle className="mr-2 size-3 shrink-0 text-orange-700/80" />
            <Text variant="span" className="text-xs text-muted-foreground">
              <strong>Calculator accuracy notice:</strong> This calculator may
              not provide accurate results for cumulative tier modes and
              non-monthly aggregation cadences. You may need to create or upload
              usage data for previous periods to get accurate pricing
              calculations.
            </Text>
          </div>
        )}

        {/* Results Display */}
        <ResultsDisplay
          totalQuantity={totalQuantity}
          allocatedUnits={planItemPrice.allocatedUnits || undefined}
          calculationResult={calculationResult}
          totalAmount={watch('amount') || 0}
          minimumSpend={planItemPrice.minimumSpend || undefined}
          currency={currency}
        />
      </div>
    )
  }

  return null
}
