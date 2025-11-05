import { getContractStatus } from '@/components/contracts/status-label'
import { ModalRouterButton } from '@/components/modal-router-button'
import { Text } from '@/components/text'
import { formatCurrency } from '@/utils'
import { CustomerContract } from '@repo/core/api/customer-contract'
import { ExternalLink } from '@repo/ui/icons'
import { formatDateRange } from '@repo/utils/formatters'
import { ucfirst } from '@repo/utils/string'

export function InvoiceContractSectionPreview({
  contract
}: {
  contract: CustomerContract
}) {
  const contractPeriod = formatDateRange(
    contract.contractStartDate,
    contract.contractEndDate
  )
  return (
    <div className="flex items-start justify-start gap-8">
      <div className="flex flex-col gap-1">
        <ModalRouterButton
          href={`/customer-contracts/${contract.uuid}/summary`}
          openInNewTab
          variant="text"
          size="text"
          className="group inline-flex p-0 text-base font-semibold text-black"
        >
          {contract.customerName} contract
          <ExternalLink className="ml-1 size-3 opacity-0 transition-opacity group-hover:opacity-100" />
        </ModalRouterButton>

        <div className="flex gap-1">
          <Text
            variant="span"
            className="whitespace-nowrap text-muted-foreground"
          >
            Status:
          </Text>
          {getContractStatus(contract.contractStatus)}
        </div>

        <div className="flex gap-1">
          <Text
            variant="span"
            className="whitespace-nowrap text-muted-foreground"
          >
            Type:
          </Text>
          <Text variant="span" className="capitalize">
            {contract.contractType.replace('_', ' ')}
          </Text>
        </div>

        <div className="flex gap-1">
          <Text
            variant="span"
            className="whitespace-nowrap text-muted-foreground"
          >
            Contract period:
          </Text>
          {contractPeriod.hasData ? (
            <Text variant="span">{contractPeriod.display}</Text>
          ) : (
            <Text variant="span" className="italic text-muted-foreground">
              {contractPeriod.display}
            </Text>
          )}
        </div>

        <div className="flex gap-1">
          <Text
            variant="span"
            className="whitespace-nowrap text-muted-foreground"
          >
            Contract value:
          </Text>
          <Text variant="span" className="font-medium">
            {formatCurrency(contract.contractAmount ?? 0, contract.currency)}
          </Text>
        </div>

        {contract.paymentTerms && (
          <div className="flex gap-1">
            <Text
              variant="span"
              className="whitespace-nowrap text-muted-foreground"
            >
              Payment terms:
            </Text>
            <Text variant="span" className="font-medium">
              {ucfirst(contract.paymentTerms)}
            </Text>
          </div>
        )}
      </div>
    </div>
  )
}
