import { createCustomer } from '@/actions/customer'
import { updateInvoice } from '@/actions/invoice'
import { CustomerCreateModal } from '@/content/customers/components/preview/modals/customer-create'
import { TextButton } from '@/content/invoices/creation-flow/components/text-button'
import { useInvoiceCreationFlowContext } from '@/content/invoices/creation-flow/provider'
import { Customer } from '@repo/core/api/customer'
import { Button } from '@repo/ui/components/base/button'
import { Form, useForm, zodResolver } from '@repo/ui/components/base/form'
import {
  CurrencyComboboxFormField,
  InputField
} from '@repo/ui/components/form-fields'
import { toast } from '@repo/ui/hooks/use-toast'
import { Loader2 } from '@repo/ui/icons'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { useShallow } from 'zustand/shallow'
import { useEscapeKey } from '../../../hooks/use-escape-key'
import { CustomerSectionStates } from '../client-section'
import {
  createDraftInvoice,
  CustomerQuickFormValues,
  customerQuickSchema
} from '../shared'

type Props = {
  invoiceUuid?: string
  existingCustomer?: Customer
  customerName: string
  setCustomerSectionData: (data: CustomerSectionStates) => void
}

export function CustomerSectionCreate({
  setCustomerSectionData,
  invoiceUuid,
  customerName,
  existingCustomer
}: Props) {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const { pageMode, setEditState, setIsLoading, isLoading } =
    useInvoiceCreationFlowContext(
      useShallow((state) => ({
        pageMode: state.pageMode,
        setEditState: state.setEditState,
        isLoading: state.isLoading,
        setIsLoading: state.setIsLoading
      }))
    )

  const router = useRouter()

  const form = useForm<CustomerQuickFormValues>({
    resolver: zodResolver(customerQuickSchema),
    defaultValues: {
      name: customerName,
      email: '',
      currency: 'USD',
      contactName: ''
    }
  })

  const { handleSubmit, control } = form

  const changeToState = (customerState: CustomerSectionStates) => {
    setCustomerSectionData({
      ...customerState
    })
    setEditState({
      isEditing: false
    })
  }

  const createCustomerAndInvoiceAndRedirect = handleSubmit(async (data) => {
    setIsLoading(true)
    // 1. create customer
    const [customerError, customer] = await createCustomer(data)

    if (customerError) {
      toast({
        title: 'Error creating customer',
        description: customerError.message,
        variant: 'destructive'
      })
      setIsLoading(false)
      return
    }

    // optimistic update
    changeToState({ state: 'preview', customer })

    // 2. create draft invoice
    const invoice = await createDraftInvoice(customer.uuid, customer.currency)

    setIsLoading(false)

    if (!invoice) {
      // rollback optimistic update
      changeToState({ state: 'select' })
      return
    }

    // 4. redirect to invoice edit page
    router.push(`/invoices/${invoice.uuid}/edit`)
  })

  const createCustomerAndUpdateInvoice = handleSubmit(async (data) => {
    if (!invoiceUuid || !existingCustomer) return

    setIsLoading(true)
    // 1. create customer
    const [customerError, customer] = await createCustomer(data)
    if (customerError) {
      toast({
        title: 'Error creating customer',
        description: customerError.message,
        variant: 'destructive'
      })
      setIsLoading(false)
      return
    }

    // optimistic update
    changeToState({ state: 'preview', customer })

    // 2. update invoice
    const [invoiceError] = await updateInvoice({
      invoiceUuid,
      payload: {
        customer: customer.uuid,
        currency: customer.currency || 'USD'
      }
    })

    if (invoiceError) {
      toast({
        title: 'Error updating invoice',
        description: invoiceError.message,
        variant: 'destructive'
      })
      // rollback optimistic update
      changeToState({
        state: 'preview',
        customer: existingCustomer
      })
    }

    setIsLoading(false)
  })

  // Handle ESC key to exit edit mode
  useEscapeKey(() => setCustomerSectionData({ state: 'select' }))

  return (
    <>
      <div className="max-w-[352px]">
        <div className="flex flex-col gap-5">
          <div className="flex flex-auto shrink-0 flex-col gap-3">
            <Form {...form}>
              <form className="flex flex-auto shrink-0 flex-col gap-3">
                <InputField
                  control={control}
                  name="name"
                  label="Name"
                  placeholder="Enter name"
                  autoFocus
                  required
                />
                <InputField
                  control={control}
                  name="email"
                  label="Email"
                  placeholder="Enter email"
                  type="email"
                />
                <InputField
                  control={control}
                  name="contactName"
                  label="Contact name"
                  placeholder="Enter contact name"
                />
                <CurrencyComboboxFormField
                  control={control}
                  name="currency"
                  label="Currency"
                  placeholder="Select currency"
                />
              </form>
            </Form>
            <TextButton onClick={() => setIsModalOpen(true)}>
              Add additional details
            </TextButton>
          </div>
          <div className="flex items-center justify-end gap-4">
            <TextButton
              onClick={() => {
                changeToState({ state: 'select' })
              }}
            >
              Cancel
            </TextButton>
            <Button
              className="flex items-center gap-1 font-semibold"
              onClick={
                pageMode === 'create'
                  ? createCustomerAndInvoiceAndRedirect
                  : createCustomerAndUpdateInvoice
              }
              disabled={isLoading}
            >
              {isLoading && <Loader2 className="size-4 animate-spin" />}
              Save
            </Button>
          </div>
        </div>
      </div>
      <CustomerCreateModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={(updatedCustomer) => {
          changeToState({ state: 'preview', customer: updatedCustomer })
        }}
      />
    </>
  )
}
