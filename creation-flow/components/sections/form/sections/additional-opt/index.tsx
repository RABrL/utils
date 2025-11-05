'use client'

import { updateInvoice } from '@/actions/invoice'
import { Text } from '@/components/text'
import { useInvoiceCreationFlowContext } from '@/content/invoices/creation-flow/provider'
import { Invoice } from '@repo/core/api/invoice'
import { Form, useForm, zodResolver } from '@repo/ui/components/base/form'
import { toast } from '@repo/ui/hooks/use-toast'
import { useShallow } from 'zustand/shallow'
import { SectionBox } from '../components/section-box'
import { AddNotesSection } from './components/add-notes-section'
import { CustomFieldsSection } from './components/custom-fields-section'
import { RecurringInvoiceSection } from './components/recurring-invoice-section'
import {
  AdditionalOptionsForm,
  AdditionalOptionsFormValues,
  additionalOptionsSchema
} from './shared'

export function AdditionalOptionsSection({
  disabled,
  invoice
}: {
  disabled?: boolean
  invoice?: Invoice
}) {
  const { editState, setIsLoading, isLoading } = useInvoiceCreationFlowContext(
    useShallow((state) => ({
      editState: state.editState,
      setIsLoading: state.setIsLoading,
      isLoading: state.isLoading
    }))
  )

  const form = useForm<AdditionalOptionsFormValues>({
    resolver: zodResolver(additionalOptionsSchema),
    defaultValues: {
      notes: invoice?.notes || '',
      customFields: invoice?.customFields || [],
      isRecurring: invoice?.isRecurring || invoice?.isSubscriptionInvoice,
      billingCycle: invoice?.billingCycle,
      paymentTerms: invoice?.paymentTerms,
      hasNotes: Boolean(invoice?.notes),
      hasCustomFields: Boolean(invoice?.customFields?.length)
    }
  })

  const handleUpdateInvoice = async (
    payload: AdditionalOptionsForm,
    errorTitle?: string
  ) => {
    if (!invoice || isLoading) return

    setIsLoading(true)
    const [error] = await updateInvoice({
      invoiceUuid: invoice.uuid,
      payload
    })

    if (error) {
      toast({
        title: errorTitle || 'Error updating additional options',
        description: error.message,
        variant: 'destructive'
      })
      return
    }

    setIsLoading(false)
  }

  return (
    <SectionBox
      header={
        <div>
          <Text variant="span" className="text-xl font-bold">
            Additional options
          </Text>
          <Text variant="p" className="mt-2 text-muted-foreground">
            Customize your invoice with additional fields to better suit your
            business needs and compliance requirements.
          </Text>
        </div>
      }
      isFade={editState.isEditing}
      className="pb-14"
    >
      <Form {...form}>
        <form className="flex flex-col gap-6" aria-disabled={disabled}>
          {/* Add Notes Section */}
          <AddNotesSection
            form={form}
            disabled={disabled}
            updateInvoice={handleUpdateInvoice}
          />

          {/* Custom Fields Section */}
          <CustomFieldsSection
            form={form}
            disabled={disabled}
            updateInvoice={handleUpdateInvoice}
          />

          {/* Recurring Invoice Section */}
          <RecurringInvoiceSection
            form={form}
            disabled={disabled || invoice?.isSubscriptionInvoice}
            updateInvoice={handleUpdateInvoice}
          />
        </form>
      </Form>
    </SectionBox>
  )
}
