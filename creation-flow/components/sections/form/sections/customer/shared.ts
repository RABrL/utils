import { createInvoice, generateInvoiceNumber } from '@/actions/invoice'
import { baseCustomerInputSchema } from '@repo/core/api/customer'
import { CurrencyChoices } from '@repo/core/schemas/helpers'
import { INVOICE_STATUSES } from '@repo/core/schemas/invoice'
import { toast } from '@repo/ui/hooks/use-toast'
import { addMonths, format } from 'date-fns'
import { z } from 'zod'

export const customerQuickSchema = baseCustomerInputSchema.pick({
  name: true,
  email: true,
  currency: true,
  contactName: true
})

export type CustomerQuickFormValues = z.infer<typeof customerQuickSchema>

export const createDraftInvoice = async (
  customerUuid: string,
  customerCurrency?: CurrencyChoices
) => {
  const [invoiceNumberError, invoiceNumber] =
    await generateInvoiceNumber(customerUuid)
  if (invoiceNumberError) {
    toast({
      title: 'Error generating invoice number',
      description: invoiceNumberError.message,
      variant: 'destructive'
    })
    return
  }

  const today = format(new Date(), 'yyyy-MM-dd')
  const dueDate = format(addMonths(new Date(), 1), 'yyyy-MM-dd')

  const [invoiceError, invoice] = await createInvoice({
    customer: customerUuid,
    currency: customerCurrency || 'USD',
    invoiceNumber: invoiceNumber.invoiceNumber,
    amount: 0,
    invoiceStatus: INVOICE_STATUSES.DRAFT,
    dueDate: dueDate,
    invoiceDate: today
  })

  if (invoiceError) {
    toast({
      title: 'Error creating invoice',
      description: invoiceError.message,
      variant: 'destructive'
    })
    return
  }

  return invoice
}
