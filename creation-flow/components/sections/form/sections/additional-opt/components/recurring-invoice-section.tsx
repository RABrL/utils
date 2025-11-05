'use client'

import {
  INVOICE_PAYMENT_TERMS,
  InvoicePaymentTerms,
  RECURRING_BILLING_CYCLE,
  RecurringBillingCycle
} from '@repo/core/schemas/invoice'
import {
  CheckboxFormField,
  SelectFormField
} from '@repo/ui/components/form-fields'
import { ucfirst } from '@repo/utils/string'
import { useCallback } from 'react'
import { UseFormReturn } from 'react-hook-form'
import { AdditionalOptionsForm, AdditionalOptionsFormValues } from '../shared'

// Transform BILLING_CYCLE enum to options array
const billingFrequencyOptions = Object.entries(RECURRING_BILLING_CYCLE)
  .filter(([, value]) => value !== 'one-time') // Exclude one-time for recurring invoices
  .map(([key, value]) => ({
    value,
    label: key
      .split('_')
      .map((word) => ucfirst(word.toLowerCase()))
      .join(' ')
  }))

// Transform INVOICE_PAYMENT_TERMS enum to options array
const paymentTermsOptions = Object.entries(INVOICE_PAYMENT_TERMS).map(
  ([key, value]) => ({
    value,
    label: key === 'EOM' ? 'End of month' : ucfirst(value)
  })
)

interface RecurringInvoiceSectionProps {
  form: UseFormReturn<AdditionalOptionsFormValues>
  disabled?: boolean
  updateInvoice: (
    payload: AdditionalOptionsForm,
    errorTitle?: string
  ) => Promise<void>
}

export function RecurringInvoiceSection({
  form,
  disabled,
  updateInvoice
}: RecurringInvoiceSectionProps) {
  const { control, watch } = form
  const isRecurring = watch('isRecurring')

  const handleUpdateInvoice = useCallback(
    (payload: AdditionalOptionsForm) => {
      updateInvoice(payload, 'Error updating recurring invoice')
    },
    [updateInvoice]
  )

  const handleIsRecurringChange = useCallback(
    (value: boolean) => {
      if (!value) {
        handleUpdateInvoice({
          isRecurring: false,
          billingCycle: null,
          paymentTerms: null
        })
      }
    },
    [handleUpdateInvoice]
  )

  const handleBillingCycleChange = useCallback(
    (value: RecurringBillingCycle) => {
      handleUpdateInvoice({
        billingCycle: isRecurring ? value : null
      })
    },
    [handleUpdateInvoice, isRecurring]
  )

  const handlePaymentTermsChange = useCallback(
    (value: InvoicePaymentTerms) => {
      handleUpdateInvoice({
        paymentTerms: isRecurring ? value : null
      })
    },
    [handleUpdateInvoice, isRecurring]
  )

  return (
    <div>
      <CheckboxFormField
        control={control}
        name="isRecurring"
        label="Make recurring invoice"
        labelClassName="font-semibold"
        disabled={disabled}
        onValueChange={handleIsRecurringChange}
      />

      {isRecurring && (
        <div className="mt-4 grid grid-cols-2 gap-4 pl-6">
          {/* Billing Frequency */}
          <SelectFormField
            control={control}
            label="Billing frequency"
            name="billingCycle"
            placeholder="Select frequency"
            options={billingFrequencyOptions}
            disabled={disabled}
            onValueChange={handleBillingCycleChange}
          />

          {/* Payment Terms */}
          <SelectFormField
            control={control}
            label="Payment terms"
            name="paymentTerms"
            placeholder="Select payment terms"
            options={paymentTermsOptions}
            disabled={disabled}
            onValueChange={handlePaymentTermsChange}
          />
        </div>
      )}
    </div>
  )
}
