import { Text } from '@/components/text'
import { numberFormatter } from '@/utils'

type AllocatedUnitsDisplayProps = {
  allocatedUnits: number
}

export function AllocatedUnitsDisplay({
  allocatedUnits
}: AllocatedUnitsDisplayProps) {
  return (
    <div className="flex justify-between text-sm">
      <Text variant="span" className="text-muted-foreground">
        Allocated units
      </Text>
      <Text variant="span" className="text-green-600">
        {numberFormatter(allocatedUnits)} (included)
      </Text>
    </div>
  )
}
