import { useEscapeKey } from '@/content/invoices/creation-flow/components/sections/form/hooks/use-escape-key'
import {
  InvoiceLineItem,
  invoiceLineItemInputSchema
} from '@repo/core/api/invoice'
import { Form, useForm, zodResolver } from '@repo/ui/components/base/form'
import { Separator } from '@repo/ui/components/base/separator'
import { isBefore, parse } from 'date-fns'
import { z } from 'zod'
import { LineItemDraft } from '../../../shared'
import { useInvoiceItemsSectionStore } from '../../../store'
import { LineItemEditActions } from './actions'
import { LineItemEditHeader } from './header'
import { LineItemEditItemOptions } from './item-options'
import { LineItemEditMainForm } from './main-form'

const dateValidation = z
  .date()
  .refine((it) => !isBefore(it, parse('1900-01-01', 'yyyy-MM-dd', new Date())))

const lineItemFormSchema = invoiceLineItemInputSchema.extend({
  name: z.string().min(1, 'Item name is required'),
  serviceStartDate: dateValidation.optional(),
  serviceEndDate: dateValidation.optional()
})

export type LineItemFormValues = z.infer<typeof lineItemFormSchema>

type LineItemEditProps = { invoiceUuid: string } & (
  | {
      mode: 'draft'
      lineItem: LineItemDraft
      setItemState?: never
    }
  | {
      mode: 'real'
      lineItem: InvoiceLineItem
      setItemState: (state: 'edit' | 'preview') => void
    }
)

export function LineItemEdit({
  lineItem,
  mode,
  setItemState,
  invoiceUuid
}: LineItemEditProps) {
  const setDraftItem = useInvoiceItemsSectionStore(
    (state) => state.setDraftItem
  )

  useEscapeKey(() =>
    mode === 'draft' ? setDraftItem(null) : setItemState('preview')
  )

  const form = useForm<LineItemFormValues>({
    resolver: zodResolver(lineItemFormSchema),
    defaultValues: {
      ...lineItem,
      name: lineItem.name ?? '',
      quantity: lineItem.quantity ?? 0,
      totalQuantity: (lineItem.totalQuantity || lineItem.quantity) ?? 0,
      unitPrice: lineItem.unitPrice ?? 0,
      displayOrder: lineItem.displayOrder ?? 0,
      taxRate: lineItem.taxRate ?? 0,
      discountPercent: lineItem.discountPercent ?? 0,
      discountAmount: lineItem.discountAmount ?? 0,
      serviceStartDate: lineItem.serviceStartDate
        ? parse(lineItem.serviceStartDate, 'yyyy-MM-dd', new Date())
        : undefined,
      serviceEndDate: lineItem.serviceEndDate
        ? parse(lineItem.serviceEndDate, 'yyyy-MM-dd', new Date())
        : undefined
    }
  })

  const { watch } = form

  const currency = lineItem.currency

  return (
    <div className="relative z-0">
      <div className="flex flex-col gap-5">
        <LineItemEditHeader
          currency={currency}
          quantity={watch('quantity')}
          unitPrice={watch('unitPrice')}
        />

        <Form {...form}>
          <form className="flex flex-col gap-5">
            <LineItemEditMainForm form={form} lineItem={lineItem} />

            <LineItemEditItemOptions form={form} currency={currency} />

            <div>
              <Separator className="mb-5" />
              {mode === 'draft' ? (
                <LineItemEditActions
                  mode="draft"
                  form={form}
                  invoiceUuid={invoiceUuid}
                />
              ) : (
                <LineItemEditActions
                  mode="real"
                  setItemState={setItemState}
                  form={form}
                  invoiceUuid={invoiceUuid}
                  lineItemUuid={lineItem.uuid}
                />
              )}
            </div>
          </form>
        </Form>
      </div>
    </div>
  )
}
