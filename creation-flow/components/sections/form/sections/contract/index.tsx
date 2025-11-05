import {
  getCustomerContract,
  getCustomerContractMinimalList
} from '@/actions/customer-contract'
import { Invoice } from '@repo/core/api/invoice'
import { InvoiceContractSection } from './client-section'

export async function InvoiceContractSectionServer({
  invoice
}: {
  invoice?: Invoice
}) {
  const [contractsError, contracts] = await getCustomerContractMinimalList()

  if (contractsError) {
    return <InvoiceContractSectionError error={contractsError.message} />
  }

  if (!invoice || !invoice.customerContractUuid)
    return <InvoiceContractSection contracts={contracts} />

  const [contractError, contract] = await getCustomerContract(
    invoice.customerContractUuid
  )

  if (contractError) {
    return (
      <InvoiceContractSectionError
        error={contractError?.notFoundError ?? contractError?.message}
      />
    )
  }

  return (
    <InvoiceContractSection
      contract={contract}
      contracts={contracts}
      invoice={invoice}
    />
  )
}

function InvoiceContractSectionError({ error }: { error: string }) {
  return <div>{error}</div>
}
