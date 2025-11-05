'use client'

import { getCustomer } from '@/actions/customer'
import { updateInvoice } from '@/actions/invoice'
import { Text } from '@/components/text'
import { useInvoiceCreationFlowContext } from '@/content/invoices/creation-flow/provider'
import { Customer, CustomerMinimalList } from '@repo/core/api/customer'
import {
  ComboboxOption,
  InputCombobox
} from '@repo/ui/components/base/input-combobox'
import { Skeleton } from '@repo/ui/components/base/skeleton'
import { toast } from '@repo/ui/hooks/use-toast'
import { useRouter } from 'next/navigation'
import { useShallow } from 'zustand/shallow'
import { CustomerSectionStates } from '../client-section'
import { createDraftInvoice } from '../shared'

type CustomerSelectorProps = {
  customers: CustomerMinimalList
  invoiceUuid?: string
  existingCustomer?: Customer
  setCustomerSectionData: (data: CustomerSectionStates) => void
}

export function CustomerSectionSelector({
  customers,
  invoiceUuid,
  existingCustomer,
  setCustomerSectionData
}: CustomerSelectorProps) {
  const router = useRouter()
  const { setEditState, setIsLoading } = useInvoiceCreationFlowContext(
    useShallow((state) => ({
      setEditState: state.setEditState,
      setIsLoading: state.setIsLoading
    }))
  )
  const pageMode = useInvoiceCreationFlowContext((state) => state.pageMode)

  // Convert customers to ComboboxOption format
  const customerOptions: ComboboxOption<{ email: string }>[] = customers.map(
    (customer) => ({
      value: customer.uuid,
      label: customer.name || 'Unnamed Customer',
      searchValue: `${customer.name || ''} ${customer.email || ''}`.trim(),
      additionalInfo: {
        email: customer.email || ''
      }
    })
  )

  const createInvoiceAndRedirect = async (customerUuid: string) => {
    setIsLoading(true)
    // 1. get customer info
    const [customerError, customer] = await getCustomer(customerUuid)

    if (customerError) {
      toast({
        title: 'Error getting customer info',
        description: customerError.message,
        variant: 'destructive'
      })
      setIsLoading(false)
      return
    }

    // optimistic update
    setCustomerSectionData({
      state: 'preview',
      customer
    })

    // 2. create draft invoice
    const invoice = await createDraftInvoice(customer.uuid, customer.currency)

    setIsLoading(false)

    if (!invoice) {
      // rollback optimistic update
      setCustomerSectionData({ state: 'select' })
      return
    }

    // 3. redirect to invoice edit page
    router.push(`/invoices/${invoice.uuid}/edit`)
  }

  const handleUpdateInvoice = async (customerUuid: string) => {
    if (!existingCustomer || !invoiceUuid) return

    // If the customer is the same, we don't need to update the invoice
    if (existingCustomer.uuid === customerUuid) {
      setCustomerSectionData({
        state: 'preview',
        customer: existingCustomer
      })
      return
    }

    setIsLoading(true)
    // 1. get customer info
    const [customerError, customer] = await getCustomer(customerUuid)

    if (customerError) {
      toast({
        title: 'Error getting customer info',
        description: customerError.message,
        variant: 'destructive'
      })
      setIsLoading(false)
      return
    }

    // optimistic update
    setCustomerSectionData({
      state: 'preview',
      customer
    })

    // 2. update invoice
    const [error] = await updateInvoice({
      invoiceUuid,
      payload: {
        customer: customerUuid
      }
    })

    setIsLoading(false)

    if (error) {
      toast({
        title: 'Error updating invoice',
        description: error.message,
        variant: 'destructive'
      })
      // rollback optimistic update
      setCustomerSectionData({
        state: 'preview',
        customer: existingCustomer
      })
    }
  }

  return (
    <div className="relative w-[352px] max-w-full flex-auto shrink-0">
      <InputCombobox
        autoFocus={true}
        options={customerOptions}
        placeholder="Find or add a customer..."
        emptyMessage="No customers found."
        onSelect={
          pageMode === 'create' ? createInvoiceAndRedirect : handleUpdateInvoice
        }
        onBlur={() => {
          if (pageMode === 'edit' && existingCustomer) {
            setCustomerSectionData({
              state: 'preview',
              customer: existingCustomer
            })
          }
        }}
        className="w-full"
        inputClassName="w-full"
        popoverClassName="@[480px]:w-[480px] @[1024px]:w-[608px]"
        createNewLabel={(inputValue) =>
          `Add ${inputValue.trim() ? inputValue : 'new customer'}`
        }
        onCreateNew={(customerName) => {
          setCustomerSectionData({
            state: 'create',
            customerName
          })
          setEditState({
            isEditing: true,
            section: 'customer'
          })
        }}
        renderOption={(option) => (
          <div className="flex items-center gap-2">
            <Text variant="span" className="font-medium">
              {option.label}
            </Text>
            {option.additionalInfo?.email && (
              <Text variant="span" className="text-muted-foreground">
                {option.additionalInfo.email}
              </Text>
            )}
          </div>
        )}
      />
    </div>
  )
}

export function CustomerSectionSelectorSkeleton() {
  return (
    <div className="relative w-[352px] max-w-full flex-auto shrink-0">
      <Skeleton className="h-10 w-full bg-gray-200" />
    </div>
  )
}
