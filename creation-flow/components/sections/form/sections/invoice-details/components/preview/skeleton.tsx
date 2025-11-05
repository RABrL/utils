import { Text } from '@/components/text'
import { Skeleton } from '@repo/ui/components/base/skeleton'

export function InvoiceDetailsSectionPreviewSkeleton() {
  return (
    <div className="flex items-start justify-start gap-8">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-5 w-32 bg-gray-200" />

        <div className="flex items-center gap-1">
          <Text
            variant="span"
            className="whitespace-nowrap text-muted-foreground"
          >
            PO number:
          </Text>
          <Skeleton className="h-4 w-24 bg-gray-200" />
        </div>

        <div className="flex items-center gap-1">
          <Text
            variant="span"
            className="whitespace-nowrap text-muted-foreground"
          >
            Invoice period:
          </Text>
          <Skeleton className="h-4 w-40 bg-gray-200" />
        </div>

        <div className="flex items-center gap-1">
          <Text
            variant="span"
            className="whitespace-nowrap text-muted-foreground"
          >
            Service period:
          </Text>
          <Skeleton className="h-4 w-40 bg-gray-200" />
        </div>

        <div className="flex items-center gap-1">
          <Text variant="span" className="text-muted-foreground">
            Currency:
          </Text>
          <Skeleton className="h-4 w-20 bg-gray-200" />
        </div>
      </div>

      <Skeleton className="h-6 w-7 bg-gray-200" />
    </div>
  )
}
