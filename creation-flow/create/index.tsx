import { PageWrapper } from '@/layouts/page-wrapper'
import { Suspense } from 'react'
import { InvoicesCreationFlowHeader } from '../components/header'
import { InvoiceFormSection } from '../components/sections/form'
import { AdditionalOptionsSection } from '../components/sections/form/sections/additional-opt'
import { InvoiceContractSectionServer } from '../components/sections/form/sections/contract'
import {
  CustomerSectionServer,
  CustomerSectionSkeleton
} from '../components/sections/form/sections/customer'
import { InvoiceDetailsSection } from '../components/sections/form/sections/invoice-details'
import { InvoiceItemsSection } from '../components/sections/form/sections/items/client-section'
import { InvoicePreviewSection } from '../components/sections/preview'
import { InvoicePreviewSectionContent } from '../components/sections/preview/components/content'
import { InvoicePreviewSectionHeader } from '../components/sections/preview/components/header'
import { InvoicesCreationFlowProvider } from '../provider'
import { InvoiceCreationFlowProps } from '../store'

export function InvoiceCreateContent() {
  const defaultProps: InvoiceCreationFlowProps = {
    pageMode: 'create'
  }

  return (
    <InvoicesCreationFlowProvider {...defaultProps}>
      <PageWrapper
        header={<InvoicesCreationFlowHeader />}
        className="flex h-full p-0"
      >
        <InvoiceFormSection>
          <Suspense fallback={<CustomerSectionSkeleton mode="create" />}>
            <CustomerSectionServer />
          </Suspense>

          <InvoiceContractSectionServer />

          <InvoiceDetailsSection />

          <InvoiceItemsSection planItems={[]} />

          <AdditionalOptionsSection disabled />
        </InvoiceFormSection>
        <InvoicePreviewSection>
          <InvoicePreviewSectionHeader />
          <InvoicePreviewSectionContent />
        </InvoicePreviewSection>
      </PageWrapper>
    </InvoicesCreationFlowProvider>
  )
}
