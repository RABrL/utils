import { Text } from '@/components/text'
import { TextButton } from '@/content/invoices/creation-flow/components/text-button'
import { FadeInBox } from '@repo/ui/components/base/fade-in-box'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger
} from '@repo/ui/components/base/tooltip'
import { DateFormField, NumberField } from '@repo/ui/components/form-fields'
import { ArrowRight, ChevronDown, Info } from '@repo/ui/icons'
import { cn } from '@repo/ui/utils'
import { useState } from 'react'
import { UseFormReturn } from 'react-hook-form'
import { LineItemFormValues } from '..'
import { quickSelectEndDate } from '../../../../shared'
import { DiscountSection } from './discount-section'

export function LineItemEditItemOptions({
  form,
  currency
}: {
  form: UseFormReturn<LineItemFormValues>
  currency?: string
}) {
  const [isOpen, setIsOpen] = useState(false)

  const { control, watch, setValue } = form

  return (
    <div>
      <TextButton className="gap-2" onClick={() => setIsOpen(!isOpen)}>
        <Text variant="span" className="font-normal">
          Item options
        </Text>
        <ChevronDown
          className={cn('size-4 transition-transform', isOpen && 'rotate-180')}
        />
      </TextButton>

      <FadeInBox fadeIn={isOpen}>
        <div className="flex flex-col gap-5 pl-1 pt-5">
          <div className="grid grid-cols-2 gap-3">
            <NumberField
              control={control}
              name="taxRate"
              labelClassName="font-semibold"
              label="Tax rate"
              onValueChange={(value) => {
                if (!value) {
                  form.setValue('taxRate', 0)
                }

                if (!value || Number(value) === 0) {
                  setValue('taxableItem', false)
                  return
                }
                setValue('taxableItem', true)
              }}
              suffixElement="%"
              maxDecimals={2}
              allowDecimals
            />

            <DiscountSection form={form} currency={currency} />
          </div>

          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <Text variant="span" className="font-semibold">
                Service period
              </Text>
              <Tooltip>
                <TooltipTrigger>
                  <Info className="size-3 shrink-0" />
                </TooltipTrigger>
                <TooltipContent className="max-w-[250px]" side="right">
                  If the supply date range for this line item is different from
                  the invoice issue date, specify the date range below.
                </TooltipContent>
              </Tooltip>
            </div>

            <div className="flex items-center gap-3">
              <DateFormField
                control={control}
                name="serviceStartDate"
                required
              />
              <ArrowRight className="h-4 w-4 flex-shrink-0 text-muted-foreground" />
              <DateFormField
                control={control}
                name="serviceEndDate"
                minDate={watch('serviceStartDate')}
                quickSelectOptions={quickSelectEndDate(
                  watch('serviceStartDate')
                )}
              />
            </div>
          </div>
        </div>
      </FadeInBox>
    </div>
  )
}
