import { getCurrencySymbol } from '@/utils'
import { InvoiceLineItem } from '@repo/core/api/invoice'
import { PRICE_TYPE } from '@repo/core/schemas/entitlements'
import {
  InputField,
  NumberField,
  TextareaField
} from '@repo/ui/components/form-fields'
import { useState } from 'react'
import { UseFormReturn } from 'react-hook-form'
import { LineItemFormValues } from '..'
import { LineItemDraft } from '../../../../shared'
import { UsageBasedSection } from './usage-based-section'

export function LineItemEditMainForm({
  form,
  lineItem
}: {
  form: UseFormReturn<LineItemFormValues>
  lineItem: InvoiceLineItem | LineItemDraft
}) {
  const { control, watch } = form

  const currency = lineItem.currency

  const priceType = watch('priceType')
  const [showManualPricing, setShowManualPricing] = useState(false)

  const isUsageBased = priceType === PRICE_TYPE.USAGE_BASED

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-auto shrink-0 flex-wrap justify-start gap-3">
        <InputField
          control={control}
          className="w-[332px]"
          label="Name"
          name="name"
          type="text"
          required
        />

        <NumberField
          control={control}
          onValueChange={(value) => {
            if (!value) {
              form.setValue(
                isUsageBased && !showManualPricing
                  ? 'totalQuantity'
                  : 'quantity',
                0
              )
            }
          }}
          name={
            isUsageBased && !showManualPricing ? 'totalQuantity' : 'quantity'
          }
          label="Qty"
          autoFocus
        />

        {(priceType === PRICE_TYPE.FIXED_FEE || showManualPricing) && (
          <NumberField
            control={control}
            name="unitPrice"
            label="Price"
            onValueChange={(value) => {
              if (!value || value === 0) {
                form.setValue('amount', 0)
              }
            }}
            allowNegative
            allowDecimals
            placeholder="0.00"
            prefixElement={getCurrencySymbol(currency ?? 'USD')}
          />
        )}
        {isUsageBased && (
          <UsageBasedSection
            lineItem={lineItem}
            form={form}
            showManualPricing={showManualPricing}
            setShowManualPricing={setShowManualPricing}
          />
        )}
      </div>

      <TextareaField
        control={control}
        name="description"
        label="Description"
        placeholder="Add a description for this line item..."
        rows={2}
        className="w-full"
      />
    </div>
  )
}
