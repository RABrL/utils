import { getCustomerMinimalList } from '@/actions/customer'
import { Text } from '@/components/text'
import { Customer } from '@repo/core/api/customer'
import { Invoice } from '@repo/core/api/invoice'
import { SectionBox } from '../components/section-box'
import { CustomerSection } from './client-section'
import { CustomerSectionPreviewSkeleton } from './components/preview'
import { CustomerSectionSelectorSkeleton } from './components/selector'

export async function CustomerSectionServer({
  customer,
  invoice
}: {
  customer?: Customer
  invoice?: Invoice
}) {
  const [customersError, customers] = await getCustomerMinimalList()
  if (customersError) {
    return <CustomerSectionError error={customersError.message} />
  }

  return (
    <CustomerSection
      customers={customers}
      customer={customer}
      invoice={invoice}
    />
  )
}

export function CustomerSectionSkeleton({ mode }: { mode: 'edit' | 'create' }) {
  return (
    <SectionBox header="Customer" isLoading>
      {mode === 'create' && <CustomerSectionSelectorSkeleton />}
      {mode === 'edit' && <CustomerSectionPreviewSkeleton />}
    </SectionBox>
  )
}

export function CustomerSectionError({ error }: { error: string }) {
  return (
    <SectionBox header="Customer">
      <Text variant="p">{error}</Text>
    </SectionBox>
  )
}
