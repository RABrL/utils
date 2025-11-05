import { ModalRouterButton } from '@/components/modal-router-button'
import { Text } from '@/components/text'
import { TextButton } from '@/content/invoices/creation-flow/components/text-button'
import { useInvoiceCreationFlowContext } from '@/content/invoices/creation-flow/provider'
import { formatEmails } from '@/utils'
import { Customer } from '@repo/core/api/customer'
import { Invoice } from '@repo/core/api/invoice'
import { INVOICE_STATUSES } from '@repo/core/schemas/invoice'
import { Button } from '@repo/ui/components/base/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@repo/ui/components/base/dropdown-menu'
import { Skeleton } from '@repo/ui/components/base/skeleton'
import { Ellipsis, ExternalLink } from '@repo/ui/icons'
import { CustomerSectionStates } from '../client-section'

export function CustomerSectionPreview({
  customer,
  invoice,
  setCustomerSectionData
}: {
  customer: Customer
  invoice?: Invoice
  setCustomerSectionData: (data: CustomerSectionStates) => void
}) {
  const setEditState = useInvoiceCreationFlowContext(
    (state) => state.setEditState
  )

  const changeToEditState = () => {
    setCustomerSectionData({
      state: 'edit',
      customer
    })
    setEditState({
      isEditing: true,
      section: 'customer'
    })
  }

  return (
    <div className="flex items-start justify-start gap-8">
      <div className="flex flex-col gap-1">
        <ModalRouterButton
          href={`/customers/${customer.uuid}/preview`}
          openInNewTab
          variant="text"
          size="text"
          className="group inline-flex p-0 text-base font-semibold text-black"
        >
          {customer.name}
          <ExternalLink className="ml-1 size-3 opacity-0 transition-opacity group-hover:opacity-100" />
        </ModalRouterButton>
        {customer.email ? (
          <Text variant="span" className="inline self-start">
            {customer.email}
          </Text>
        ) : (
          <TextButton
            onClick={() => {
              changeToEditState()
            }}
          >
            Add email
          </TextButton>
        )}
        {customer.contactName && (
          <div className="flex gap-1">
            <Text variant="span" className="text-muted-foreground">
              Contact name:
            </Text>
            <Text variant="span" className="font-medium">
              {customer.contactName}
            </Text>
          </div>
        )}
        {customer.billingEmails && customer.billingEmails.length > 0 && (
          <div className="flex gap-1">
            <Text variant="span" className="text-muted-foreground">
              Billing emails:
            </Text>
            <Text variant="span" className="font-medium">
              {formatEmails(customer.billingEmails)}
            </Text>
          </div>
        )}
      </div>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="h-6 w-7">
            <Ellipsis className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem
            onClick={() => {
              changeToEditState()
            }}
          >
            Edit customer information
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => setCustomerSectionData({ state: 'select' })}
            disabled={invoice?.invoiceStatus === INVOICE_STATUSES.SENT}
          >
            Switch customer
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}

export function CustomerSectionPreviewSkeleton() {
  return (
    <div className="flex items-start justify-start gap-8">
      <div className="flex flex-col gap-2">
        {/* Customer Name Skeleton */}
        <Skeleton className="h-5 w-48 bg-gray-200" />

        {/* Email Skeleton */}
        <Skeleton className="h-4 w-40 bg-gray-200" />

        {/* Contact name Section Skeleton */}
        <div className="flex items-center gap-1">
          <Text variant="span" className="text-muted-foreground">
            Contact name:
          </Text>
          <Skeleton className="h-4 w-32 bg-gray-200" />
        </div>

        {/* Billing emails Section Skeleton */}
        <div className="flex items-center gap-1">
          <Text variant="span" className="text-muted-foreground">
            Billing emails:
          </Text>
          <Skeleton className="h-4 w-40 bg-gray-200" />
        </div>
      </div>

      <Skeleton className="h-6 w-7 bg-gray-200" />
    </div>
  )
}
