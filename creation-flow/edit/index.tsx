import { getCustomer } from '@/actions/customer'
import { getInvoice } from '@/actions/invoice'
import { PageWrapper } from '@/layouts/page-wrapper'
import { Suspense } from 'react'
import {
  InvoicesCreationFlowHeader,
  InvoicesCreationFlowHeaderError,
  InvoicesCreationFlowHeaderSkeleton
} from '../components/header'
import { InvoiceFormSection } from '../components/sections/form'
import { AdditionalOptionsSection } from '../components/sections/form/sections/additional-opt'
import { AdditionalOptionsSectionSkeleton } from '../components/sections/form/sections/additional-opt/skeleton'
import { InvoiceContractSectionServer } from '../components/sections/form/sections/contract'
import { InvoiceContractSectionSkeleton } from '../components/sections/form/sections/contract/client-section'
import {
  CustomerSectionError,
  CustomerSectionServer,
  CustomerSectionSkeleton
} from '../components/sections/form/sections/customer'
import {
  InvoiceDetailsSection,
  InvoiceDetailsSectionSkeleton
} from '../components/sections/form/sections/invoice-details'
import { InvoiceItemsSectionServer } from '../components/sections/form/sections/items'
import { InvoiceItemsSectionSkeleton } from '../components/sections/form/sections/items/client-section'
import { InvoicePreviewSection } from '../components/sections/preview'
import { InvoicePreviewSectionContent } from '../components/sections/preview/components/content'
import { InvoicePreviewSectionHeader } from '../components/sections/preview/components/header'
import { InvoicesCreationFlowProvider } from '../provider'
import { InvoiceCreationFlowProps } from '../store'

export async function InvoiceEditContent({
  invoiceUuid
}: {
  invoiceUuid: string
}) {
  const [invoiceError, invoice] = await getInvoice(invoiceUuid)
  if (invoiceError) {
    return <InvoiceEditError message={invoiceError.message} />
  }

  const [customerError, customer] = await getCustomer(invoice.customer)
  if (customerError) {
    return (
      <InvoiceEditError
        message={customerError.notFoundError ?? customerError.message}
      />
    )
  }

  const defaultProps: InvoiceCreationFlowProps = {
    pageMode: 'edit'
  }

  return (
    <InvoicesCreationFlowProvider {...defaultProps}>
      <PageWrapper
        header={<InvoicesCreationFlowHeader invoice={invoice} />}
        className="flex h-full p-0"
      >
        <div className="relative mx-auto my-0 flex min-h-full flex-auto basis-full flex-row items-stretch">
          <InvoiceFormSection>
            <Suspense fallback={<CustomerSectionSkeleton mode="edit" />}>
              <CustomerSectionServer customer={customer} invoice={invoice} />
            </Suspense>

            <InvoiceContractSectionServer invoice={invoice} />

            <InvoiceDetailsSection invoice={invoice} />

            <Suspense fallback={<InvoiceItemsSectionSkeleton />}>
              <InvoiceItemsSectionServer invoice={invoice} />
            </Suspense>

            <AdditionalOptionsSection invoice={invoice} />
          </InvoiceFormSection>

          <InvoicePreviewSection>
            <InvoicePreviewSectionHeader />
            <InvoicePreviewSectionContent invoice={invoice} />
          </InvoicePreviewSection>
        </div>
      </PageWrapper>
    </InvoicesCreationFlowProvider>
  )
}

export async function InvoiceEditContentSkeleton() {
  return (
    <PageWrapper
      header={<InvoicesCreationFlowHeaderSkeleton />}
      className="flex h-full p-0 @container"
    >
      <InvoiceFormSection>
        <CustomerSectionSkeleton mode="edit" />

        <InvoiceContractSectionSkeleton />

        <InvoiceDetailsSectionSkeleton />

        <InvoiceItemsSectionSkeleton />

        <AdditionalOptionsSectionSkeleton />
      </InvoiceFormSection>

      <InvoicePreviewSection>
        <InvoicePreviewSectionHeader />
        <InvoicePreviewSectionContent isSuspense />
      </InvoicePreviewSection>
    </PageWrapper>
  )
}

function InvoiceEditError({ message }: { message: string }) {
  return (
    <PageWrapper
      header={<InvoicesCreationFlowHeaderError message={message} />}
      scrollable={false}
      className="flex h-full p-0 @container"
    >
      <InvoiceFormSection>
        <CustomerSectionError error={message} />
      </InvoiceFormSection>
      <InvoicePreviewSection>
        <div>Invoice preview</div>
      </InvoicePreviewSection>
    </PageWrapper>
  )
}
