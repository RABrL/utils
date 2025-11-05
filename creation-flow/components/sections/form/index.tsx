'use client'

import { cn } from '@repo/ui/utils'
import { useInvoiceCreationFlowHeaderStore } from '../../../store'

export function InvoiceFormSection({
  children
}: {
  children: React.ReactNode
}) {
  const showPreview = useInvoiceCreationFlowHeaderStore(
    (state) => state.showPreview
  )

  return (
    <section
      className={cn(
        'relative flex w-full flex-auto flex-col items-center overflow-hidden bg-white',
        showPreview &&
          'w-0 flex-initial shrink-0 @[1024px]:w-1/2 @[1024px]:min-w-fit'
      )}
    >
      <div
        className={cn(
          'relative w-fit flex-auto flex-shrink-0',
          showPreview && 'absolute -z-10 @[1024px]:relative @[1024px]:z-0'
        )}
      >
        <div className="min-w-[350px] space-y-14 p-5 @[480px]:p-9 @[767px]:w-[608px]">
          {children}
        </div>
      </div>
    </section>
  )
}
