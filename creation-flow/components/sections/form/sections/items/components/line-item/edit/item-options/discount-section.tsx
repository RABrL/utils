import { Button } from '@repo/ui/components/base/button'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger
} from '@repo/ui/components/base/tooltip'
import { NumberField } from '@repo/ui/components/form-fields'
import { useEffect, useState } from 'react'
import { UseFormReturn } from 'react-hook-form'
import { LineItemFormValues } from '..'

type DiscountSectionProps = {
  form: UseFormReturn<LineItemFormValues>
  currency?: string
}

export function DiscountSection({ form, currency }: DiscountSectionProps) {
  const { control, watch, setValue } = form
  const discountPercent = watch('discountPercent')
  const unitPrice = watch('unitPrice')

  const [discountMode, setDiscountMode] = useState<'percentage' | 'amount'>(
    discountPercent && discountPercent > 0 ? 'percentage' : 'amount'
  )

  // Check if unit price is negative (credit/refund)
  const isNegativeUnitPrice = unitPrice < 0

  // Clear discount values when unit price becomes negative
  useEffect(() => {
    if (isNegativeUnitPrice) {
      setValue('discountAmount', 0)
      setValue('discountPercent', 0)
    }
  }, [isNegativeUnitPrice, setValue])

  return (
    <div>
      {discountMode === 'percentage' ? (
        <NumberField
          control={control}
          name="discountPercent"
          label="Discount percentage"
          labelClassName="font-semibold"
          allowDecimals
          maxDecimals={2}
          suffixElement={
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  onClick={() => {
                    setDiscountMode('amount')
                    setValue('discountPercent', 0)
                  }}
                  variant="ghost"
                  className="-mr-[10px]"
                >
                  %
                </Button>
              </TooltipTrigger>
              <TooltipContent>Change to amount</TooltipContent>
            </Tooltip>
          }
          interactiveSuffix
          disabled={isNegativeUnitPrice}
          description={
            isNegativeUnitPrice
              ? 'Discounts are not applicable to items with negative unit prices.'
              : undefined
          }
        />
      ) : (
        <NumberField
          control={control}
          name="discountAmount"
          label="Discount amount"
          labelClassName="font-semibold"
          allowDecimals
          suffixElement={
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  onClick={() => {
                    setDiscountMode('percentage')
                    setValue('discountAmount', 0)
                  }}
                  variant="ghost"
                  className="-mr-[10px]"
                >
                  {currency}
                </Button>
              </TooltipTrigger>
              <TooltipContent>Change to percentage</TooltipContent>
            </Tooltip>
          }
          interactiveSuffix
          disabled={isNegativeUnitPrice}
          description={
            isNegativeUnitPrice
              ? 'Discounts are not applicable to items with negative unit prices.'
              : undefined
          }
        />
      )}
    </div>
  )
}
