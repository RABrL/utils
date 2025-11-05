import { Invoice, InvoiceLineItem } from '@repo/core/api/invoice'
import { PRICE_TYPE } from '@repo/core/schemas/entitlements'
import { QuickSelectOption } from '@repo/ui/components/base/date-picker'
import { addMonths, addYears, subDays } from 'date-fns'

export type LineItemDraft = Omit<InvoiceLineItem, 'uuid'>

export type LineItemMode = 'real' | 'draft'

export const quickSelectEndDate = (
  serviceStartDate?: Date | null | ''
): QuickSelectOption[] => {
  if (!serviceStartDate) return []

  return [
    {
      label: 'Month later',
      value: 'month-later',
      getDate: () => subDays(addMonths(serviceStartDate, 1), 1)
    },
    {
      label: '3 months later',
      value: '3-months-later',
      getDate: () => subDays(addMonths(serviceStartDate, 3), 1)
    },
    {
      label: '6 months later',
      value: '6-months-later',
      getDate: () => subDays(addMonths(serviceStartDate, 6), 1)
    },
    {
      label: '1 year later',
      value: '1-year-later',
      getDate: () => subDays(addYears(serviceStartDate, 1), 1)
    }
  ]
}

export const defaultLineItem = (invoice: Invoice): LineItemDraft => {
  return {
    currency: invoice.currency,
    quantity: 1,
    unitPrice: 0,
    amount: 0,
    taxableItem: false,
    priceType: PRICE_TYPE.FIXED_FEE,
    invoice: invoice.uuid
  }
}
