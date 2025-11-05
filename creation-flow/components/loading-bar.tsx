import { cn } from '@repo/ui/utils'

export function InvoiceCreationFlowLoadingBar({
  isLoading
}: {
  isLoading: boolean
}) {
  return (
    <div className="relative z-10 w-full">
      <div
        className={cn(
          'absolute top-0 h-0 w-full overflow-hidden bg-[#f5f6f8] opacity-0 transition-all duration-75',
          isLoading && '-top-0.5 h-1 opacity-100'
        )}
      >
        <div
          className={cn(
            'absolute inset-0 z-20 w-full animate-slide-x bg-transparent bg-gradient-to-r from-transparent from-0% via-primary-40 via-20% to-transparent to-100%',
            isLoading ? 'block' : 'hidden'
          )}
        />
      </div>
    </div>
  )
}
