import { Text } from '@/components/text'
import { Skeleton } from '@repo/ui/components/base/skeleton'
import { SectionBox } from '../components/section-box'

export function AdditionalOptionsSectionSkeleton() {
  return (
    <SectionBox
      header={
        <div>
          <Text variant="span" className="text-xl font-semibold">
            Additional options
          </Text>
          <Text variant="p" className="mt-2 text-muted-foreground">
            Customize your invoice with additional fields to better suit your
            business needs and compliance requirements.
          </Text>
        </div>
      }
      isLoading
    >
      <div className="flex flex-col gap-6">
        {/* Notes Section Skeleton */}
        <div>
          <div className="flex items-center gap-2">
            <Skeleton className="h-4 w-4 bg-gray-200" />
            <Skeleton className="h-5 w-12 bg-gray-200" />
          </div>
        </div>

        {/* Custom Fields Section Skeleton */}
        <div>
          <div className="flex items-center gap-2">
            <Skeleton className="h-4 w-4 bg-gray-200" />
            <Skeleton className="h-5 w-24 bg-gray-200" />
          </div>
        </div>

        {/* Recurring Invoice Section Skeleton */}
        <div>
          <div className="flex items-center gap-2">
            <Skeleton className="h-4 w-4 bg-gray-200" />
            <Skeleton className="h-5 w-36 bg-gray-200" />
          </div>
        </div>
      </div>
    </SectionBox>
  )
}
