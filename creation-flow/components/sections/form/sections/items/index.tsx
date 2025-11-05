import { getPlanItemList } from '@/actions/entitlements'
import { Invoice } from '@repo/core/api/invoice'
import { InvoiceItemsSection } from './client-section'

export async function InvoiceItemsSectionServer({
  invoice
}: {
  invoice?: Invoice
}) {
  const [error, planItems] = await getPlanItemList()

  if (error) {
    return (
      <InvoiceItemsSectionError
        message={error?.notFoundError ?? error?.message}
      />
    )
  }

  return <InvoiceItemsSection planItems={planItems} invoice={invoice} />
}

function InvoiceItemsSectionError({ message }: { message: string }) {
  return <div>{message}</div>
}
