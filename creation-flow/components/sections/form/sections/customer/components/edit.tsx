import { updateCustomer } from '@/actions/customer'
import { CustomerEditModal } from '@/content/customers/components/preview/modals/customer-edit'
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
import { useState } from 'react'
import { useEscapeKey } from '../../../hooks/use-escape-key'
import { CustomerSectionStates } from '../client-section'
import { CustomerQuickFormValues, customerQuickSchema } from '../shared'

export function CustomerSectionEdit({
  customer,
  setCustomerSectionData
}: {
  customer: Customer
  setCustomerSectionData: (data: CustomerSectionStates) => void
}) {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const setEditState = useInvoiceCreationFlowContext(
    (state) => state.setEditState
  )
  const setIsLoading = useInvoiceCreationFlowContext(
    (state) => state.setIsLoading
  )

  const form = useForm<CustomerQuickFormValues>({
    resolver: zodResolver(customerQuickSchema),
    defaultValues: {
      name: customer.name,
      email: customer.email,
      currency: customer.currency || 'USD',
      contactName: customer.contactName
    }
  })

  const { handleSubmit, control } = form

  const changeToPreviewState = (customer: Customer) => {
    setCustomerSectionData({
      state: 'preview',
      customer: customer
    })
    setEditState({
      isEditing: false
    })
  }

  const handleUpdateCustomer = handleSubmit(async (data) => {
    // Optimistic update
    changeToPreviewState({ ...customer, ...data })

    // Real update
    setIsLoading(true)
    const [error, updatedCustomer] = await updateCustomer({
      uuid: customer.uuid,
      payload: data
    })

    setIsLoading(false)

    if (error) {
      toast({
        title: 'Error updating customer',
        description: error.message,
        variant: 'destructive'
      })
      // Rollback optimistic update
      setCustomerSectionData({
        state: 'preview',
        customer: customer
      })
      return
    }

    changeToPreviewState(updatedCustomer)
  })

  // Handle ESC key to exit edit mode
  useEscapeKey(() => setCustomerSectionData({ state: 'preview', customer }))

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
                  autoComplete="off"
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
                changeToPreviewState(customer)
              }}
            >
              Cancel
            </TextButton>
            <Button
              className="flex items-center gap-1 font-semibold"
              onClick={handleUpdateCustomer}
            >
              Save
            </Button>
          </div>
        </div>
      </div>
      <CustomerEditModal
        isOpen={isModalOpen}
        customer={{
          ...customer,
          name: form.getValues('name'),
          email: form.getValues('email'),
          currency: form.getValues('currency'),
          contactName: form.getValues('contactName')
        }}
        onClose={() => setIsModalOpen(false)}
        onSubmit={(updatedCustomer) => {
          changeToPreviewState(updatedCustomer)
        }}
      />
    </>
  )
}
