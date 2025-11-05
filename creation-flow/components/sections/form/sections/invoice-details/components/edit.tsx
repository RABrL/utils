import { updateInvoice } from '@/actions/invoice'
import { useEscapeKey } from '@/content/invoices/creation-flow/components/sections/form/hooks/use-escape-key'
import { TextButton } from '@/content/invoices/creation-flow/components/text-button'
import { useInvoiceCreationFlowContext } from '@/content/invoices/creation-flow/provider'
import { baseInvoiceInputSchema, Invoice } from '@repo/core/api/invoice'
import { Button } from '@repo/ui/components/base/button'
import { Form, useForm, zodResolver } from '@repo/ui/components/base/form'
import { Label } from '@repo/ui/components/base/label'
import {
  CurrencyComboboxFormField,
  DateFormField,
  InputField,
  MultiInputField
} from '@repo/ui/components/form-fields'
import { toast } from '@repo/ui/hooks/use-toast'
import { ArrowRight } from '@repo/ui/icons'
import { format, isBefore, parse } from 'date-fns'
import { z } from 'zod'
import { InvoiceDetailsSectionState } from '..'
import { quickSelectEndDate } from '../../items/shared'

const dateValidation = z
  .date()
  .refine((it) => !isBefore(it, parse('1900-01-01', 'yyyy-MM-dd', new Date())))

const invoiceDetailsSchema = baseInvoiceInputSchema
  .pick({
    invoiceNumber: true,
    purchaseOrderNumber: true,
    invoiceDate: true,
    dueDate: true,
    serviceStartDate: true,
    serviceEndDate: true,
    currency: true,
    recipients: true
  })
  .extend({
    invoiceDate: dateValidation,
    dueDate: dateValidation,
    serviceStartDate: dateValidation.optional(),
    serviceEndDate: dateValidation.optional()
  })

type InvoiceDetailsFormValues = z.infer<typeof invoiceDetailsSchema>

export function InvoiceDetailsSectionEdit({
  setState,
  invoice
}: {
  setState: (state: InvoiceDetailsSectionState) => void
  invoice?: Invoice
}) {
  const setEditState = useInvoiceCreationFlowContext(
    (state) => state.setEditState
  )
  const setIsLoading = useInvoiceCreationFlowContext(
    (state) => state.setIsLoading
  )

  const form = useForm<InvoiceDetailsFormValues>({
    resolver: zodResolver(invoiceDetailsSchema),
    defaultValues: {
      invoiceNumber: invoice?.invoiceNumber,
      purchaseOrderNumber: invoice?.purchaseOrderNumber,
      invoiceDate: invoice?.invoiceDate
        ? parse(invoice.invoiceDate, 'yyyy-MM-dd', new Date())
        : undefined,
      dueDate: invoice?.dueDate
        ? parse(invoice.dueDate, 'yyyy-MM-dd', new Date())
        : undefined,
      serviceStartDate: invoice?.serviceStartDate
        ? parse(invoice.serviceStartDate, 'yyyy-MM-dd', new Date())
        : undefined,
      serviceEndDate: invoice?.serviceEndDate
        ? parse(invoice.serviceEndDate, 'yyyy-MM-dd', new Date())
        : undefined,
      currency: invoice?.currency,
      recipients: Array.from(new Set([...(invoice?.recipients || [])]))
    }
  })

  const { handleSubmit, control } = form

  const changeToPreviewState = (invoice?: Invoice) => {
    setState({
      state: 'preview',
      invoice
    })
    setEditState({
      isEditing: false
    })
  }

  // Handle ESC key to exit edit mode
  useEscapeKey(() =>
    setState({
      state: 'preview',
      invoice
    })
  )

  const handleUpdateInvoiceDetails = handleSubmit(async (data) => {
    if (!invoice) return

    // Optimistic update
    changeToPreviewState({
      ...invoice,
      ...data,
      dueDate: format(data.dueDate, 'yyyy-MM-dd'),
      invoiceDate: format(data.invoiceDate, 'yyyy-MM-dd'),
      serviceStartDate:
        data.serviceStartDate && format(data.serviceStartDate, 'yyyy-MM-dd'),
      serviceEndDate:
        data.serviceEndDate && format(data.serviceEndDate, 'yyyy-MM-dd')
    })

    // Real update
    setIsLoading(true)
    const [error] = await updateInvoice({
      invoiceUuid: invoice.uuid,
      payload: {
        ...data,
        invoiceDate: format(data.invoiceDate, 'yyyy-MM-dd'),
        dueDate: format(data.dueDate, 'yyyy-MM-dd'),
        serviceStartDate:
          data.serviceStartDate && format(data.serviceStartDate, 'yyyy-MM-dd'),
        serviceEndDate:
          data.serviceEndDate && format(data.serviceEndDate, 'yyyy-MM-dd')
      }
    })

    if (error) {
      toast({
        title: 'Error updating invoice',
        description: error.message,
        variant: 'destructive'
      })
      // Rollback optimistic update
      setState({
        state: 'preview',
        invoice
      })
    }

    setIsLoading(false)
  })

  return (
    <div className="max-w-[390px]">
      <div className="flex flex-col gap-5">
        <Form {...form}>
          <form className="flex flex-auto shrink-0 flex-col gap-3">
            <div className="grid grid-cols-2 gap-3">
              <InputField
                control={control}
                name="invoiceNumber"
                label="Invoice number"
                placeholder="Enter invoice number"
                autoComplete="off"
                required
              />
              <InputField
                control={control}
                name="purchaseOrderNumber"
                label="PO number"
                autoComplete="off"
                placeholder="Enter PO number"
              />
            </div>

            <div className="flex flex-col gap-2">
              <Label className="text-sm font-medium">Invoice period</Label>
              <div className="flex items-center gap-3">
                <DateFormField control={control} name="invoiceDate" required />
                <ArrowRight className="h-4 w-4 flex-shrink-0 text-muted-foreground" />
                <DateFormField
                  control={control}
                  name="dueDate"
                  minDate={form.watch('invoiceDate')}
                  quickSelectOptions={quickSelectEndDate(
                    form.watch('invoiceDate')
                  )}
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <Label className="text-sm font-medium">Service period</Label>
              <div className="flex items-center gap-3">
                <DateFormField
                  control={control}
                  name="serviceStartDate"
                  className="min-w-[142px]"
                  required
                />
                <ArrowRight className="h-4 w-4 flex-shrink-0 text-muted-foreground" />
                <DateFormField
                  control={control}
                  name="serviceEndDate"
                  className="min-w-[142px]"
                  minDate={form.watch('serviceStartDate')}
                  quickSelectOptions={quickSelectEndDate(
                    form.watch('serviceStartDate')
                  )}
                />
              </div>
            </div>

            <CurrencyComboboxFormField
              control={control}
              name="currency"
              label="Currency"
              placeholder="Select currency"
            />

            <MultiInputField
              control={control}
              name="recipients"
              label="CC emails"
              type="email"
              placeholder="Enter email addresses"
              description="Additional email addresses to add to the invoice CC list. Press Enter to confirm each email."
            />
          </form>
        </Form>
        <div className="flex items-center justify-end gap-4">
          <TextButton
            onClick={() => {
              changeToPreviewState(invoice)
            }}
          >
            Cancel
          </TextButton>
          <Button
            className="flex items-center gap-1 font-semibold"
            onClick={handleUpdateInvoiceDetails}
          >
            Save
          </Button>
        </div>
      </div>
    </div>
  )
}
