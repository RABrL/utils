import { InvoiceIframePreview } from '@/components/invoice/pdf-html'
import { ModalRouterButton } from '@/components/modal-router-button'
import PdfViewer from '@/components/pdf-viewer'
import { TabsSection } from '@/components/tabs-section'
import { Text } from '@/components/text'
import { Invoice } from '@repo/core/api/invoice'
import { TabsContent } from '@repo/ui/components/base/tabs'
import { Lightbulb } from '@repo/ui/icons'

export async function InvoicePreviewSectionContent({
  invoice,
  isSuspense
}: {
  invoice?: Invoice
  isSuspense?: boolean
}) {
  // For create page (no invoice), show example; for edit page, show actual invoice
  const isCreatePage = !invoice

  const tabs = [{ label: 'Invoice PDF', value: 'invoice' }]

  if (invoice?.customerContractUrl) {
    tabs.push({ label: 'Contract', value: 'contract' })
  }

  return (
    <div className="sticky top-0 z-20 -mx-10 px-10">
      <TabsSection
        defaultTab="invoice"
        tabs={tabs}
        sticky
        observerId="invoice-preview-header"
        className="w-full bg-muted"
      >
        <TabsContent value="invoice" className="mt-6">
          {isCreatePage ? (
            <InvoiceIframePreview src="/invoices/pdf-example" />
          ) : (
            // Show HTML preview for edit page with actual invoice data
            <InvoiceIframePreview
              src={`/invoices/${invoice?.uuid}/pdf-html`}
              refreshTrigger={invoice?.updatedAt}
              isSuspense={isSuspense}
            />
          )}
        </TabsContent>
        {invoice?.customerContractUrl && (
          <TabsContent value="contract" className="mt-6">
            <PdfViewer
              file={invoice?.customerContractUrl ?? ''}
              downloadButton={{
                fileUrl: invoice?.customerContractUrl ?? '',
                filename: invoice?.customerName
                  ? `contract-${invoice?.customerName}.pdf`
                  : 'contract.pdf',
                tooltip: 'Download Contract'
              }}
            />
          </TabsContent>
        )}
      </TabsSection>

      <div className="flex items-center gap-2">
        <Lightbulb className="size-4 text-primary" />
        <Text variant="p" className="text-muted-foreground">
          <strong>Tip:</strong> Change how this page looks in{' '}
          <ModalRouterButton
            href="/settings/company/branding/invoice"
            variant="link"
            className="p-0"
            openInNewTab
          >
            branding
          </ModalRouterButton>
        </Text>
      </div>
    </div>
  )
}
