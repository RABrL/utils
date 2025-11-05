import { Text } from '@/components/text'
import { Button } from '@repo/ui/components/base/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@repo/ui/components/base/dropdown-menu'
import { Ellipsis } from '@repo/ui/icons'

export function InvoiceDetailsSectionPreviewExample() {
  return (
    <div className="flex items-start justify-start gap-8">
      <div className="flex flex-col gap-1">
        <Text variant="span" className="text-base font-semibold">
          EXAMPLE-0001
        </Text>

        <div className="flex gap-1">
          <Text
            variant="span"
            className="whitespace-nowrap text-muted-foreground"
          >
            PO number:
          </Text>
          <Text variant="span" className="font-medium">
            PO-EXAMPLE-0001
          </Text>
        </div>

        <div className="flex gap-1">
          <Text
            variant="span"
            className="whitespace-nowrap text-muted-foreground"
          >
            Invoice period:
          </Text>
          <Text
            variant="span"
            className="font-medium italic text-muted-foreground"
          >
            Not set
          </Text>
        </div>

        <div className="flex gap-1">
          <Text
            variant="span"
            className="whitespace-nowrap text-muted-foreground"
          >
            Service period:
          </Text>
          <Text
            variant="span"
            className="font-medium italic text-muted-foreground"
          >
            Not set
          </Text>
        </div>

        <div className="flex gap-1">
          <Text variant="span" className="text-muted-foreground">
            Currency:
          </Text>
          <Text
            variant="span"
            className="font-medium italic text-muted-foreground"
          >
            Not set
          </Text>
        </div>
      </div>

      <DropdownMenu>
        <DropdownMenuTrigger asChild disabled>
          <Button variant="ghost" size="icon" className="h-6 w-7">
            <Ellipsis className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem onClick={() => {}} disabled>
            Edit invoice information
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
