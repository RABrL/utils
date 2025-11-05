'use client'

import { cn } from '@repo/ui/utils'
import { useInvoiceCreationFlowHeaderStore } from '../../../store'

export function InvoicePreviewSection({
  children
}: {
  children: React.ReactNode
}) {
  const showPreview = useInvoiceCreationFlowHeaderStore(
    (state) => state.showPreview
  )

  return (
    <section
      id="preview-container"
      className={cn(
        'flex shrink-0 basis-0 justify-center bg-muted',
        showPreview && 'basis-full @[1024px]:basis-1/2 @[1024px]:border-l'
      )}
    >
      <div
        className={cn(
          'relative max-w-[825px] px-3 py-10 @[1024px]:mx-auto @[1200px]:px-10',
          showPreview && 'z-0',
          !showPreview && 'absolute -z-10'
        )}
      >
        {children}
      </div>
    </section>
  )
}
