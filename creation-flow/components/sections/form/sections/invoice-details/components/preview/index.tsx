'use client'

import { Text } from '@/components/text'
import { TextButton } from '@/content/invoices/creation-flow/components/text-button'
import { useInvoiceCreationFlowContext } from '@/content/invoices/creation-flow/provider'
import { useCurrencyName } from '@/hooks/use-currency-name'
import { formatEmails } from '@/utils'
import { Invoice } from '@repo/core/api/invoice'
import { Button } from '@repo/ui/components/base/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@repo/ui/components/base/dropdown-menu'
import { Ellipsis } from '@repo/ui/icons'
import { formatDateRange } from '@repo/utils/formatters'
import { InvoiceDetailsSectionState } from '../../'
import { InvoiceDetailsSectionPreviewExample } from './example'

export function InvoiceDetailsSectionPreview({
  invoice,
  setState
}: {
  invoice?: Invoice
  setState: (state: InvoiceDetailsSectionState) => void
}) {
  const setEditState = useInvoiceCreationFlowContext(
    (state) => state.setEditState
  )
  const currencyName = useCurrencyName(invoice?.currency)

  // If there is not invoice we are in create page
  if (!invoice) {
    return <InvoiceDetailsSectionPreviewExample />
  }

  const changeToEditState = () => {
    setState({
      state: 'edit',
      invoice
    })
    setEditState({
      isEditing: true,
      section: 'invoiceDetails'
    })
  }

  const invoicePeriod = formatDateRange(invoice.invoiceDate, invoice.dueDate)
  const servicePeriod = formatDateRange(
    invoice.serviceStartDate,
    invoice.serviceEndDate
  )

  const invoiceCCRecipients = Array.from(
    new Set([...(invoice.recipients || [])])
  )

  return (
    <div className="flex items-start justify-start gap-8">
      <div className="flex flex-col gap-1">
        <Text variant="span" className="text-base font-semibold">
          {invoice.invoiceNumber}
        </Text>

        {invoice.purchaseOrderNumber ? (
          <div className="flex gap-1">
            <Text
              variant="span"
              className="whitespace-nowrap text-muted-foreground"
            >
              PO number:
            </Text>
            <Text variant="span">{invoice.purchaseOrderNumber}</Text>
          </div>
        ) : (
          <TextButton onClick={changeToEditState}>Add PO number</TextButton>
        )}

        <div className="flex gap-1">
          <Text
            variant="span"
            className="whitespace-nowrap text-muted-foreground"
          >
            Invoice period:
          </Text>
          {invoicePeriod.hasData ? (
            <Text variant="span">{invoicePeriod.display}</Text>
          ) : (
            <Text variant="span" className="italic text-muted-foreground">
              {invoicePeriod.display}
            </Text>
          )}
        </div>

        <div className="flex gap-1">
          <Text
            variant="span"
            className="whitespace-nowrap text-muted-foreground"
          >
            Service period:
          </Text>
          {servicePeriod.hasData ? (
            <Text variant="span">{servicePeriod.display}</Text>
          ) : (
            <Text
              variant="span"
              className="font-medium italic text-muted-foreground"
            >
              {servicePeriod.display}
            </Text>
          )}
        </div>

        <div className="flex gap-1">
          <Text variant="span" className="text-muted-foreground">
            Currency:
          </Text>
          <Text variant="span">{invoice.currency}</Text>
          {currencyName && (
            <Text variant="span" className="font-medium text-muted-foreground">
              - {currencyName}
            </Text>
          )}
        </div>

        {invoiceCCRecipients.length > 0 ? (
          <div className="flex gap-1">
            <Text variant="span" className="text-muted-foreground">
              CC emails:
            </Text>
            <Text variant="span">{formatEmails(invoiceCCRecipients)}</Text>
          </div>
        ) : (
          <TextButton onClick={changeToEditState}>Add CC emails</TextButton>
        )}
      </div>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="h-6 w-7">
            <Ellipsis className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem onClick={changeToEditState}>
            Edit invoice information
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
