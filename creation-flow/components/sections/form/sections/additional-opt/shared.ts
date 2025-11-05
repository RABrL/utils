import { baseInvoiceInputSchema } from '@repo/core/api/invoice'
import { z } from 'zod'

// Additional options schema using the same pattern
export const additionalOptionsSchema = baseInvoiceInputSchema
  .pick({
    notes: true,
    customFields: true,
    isRecurring: true,
    billingCycle: true,
    paymentTerms: true
  })
  .extend({
    hasNotes: z.boolean(),
    hasCustomFields: z.boolean()
  })

export type AdditionalOptionsFormValues = z.infer<
  typeof additionalOptionsSchema
>

export type AdditionalOptionsForm = Omit<
  AdditionalOptionsFormValues,
  'hasNotes' | 'hasCustomFields'
>
