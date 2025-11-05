import { deleteInvoiceLineItem } from '@/actions/invoice'
import { useInvoiceCreationFlowContext } from '@/content/invoices/creation-flow/provider'
import { InvoiceLineItem } from '@repo/core/api/invoice'
import { Button } from '@repo/ui/components/base/button'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger
} from '@repo/ui/components/base/tooltip'
import { toast } from '@repo/ui/hooks/use-toast'
import { Pencil, Trash } from '@repo/ui/icons'
import { useShallow } from 'zustand/shallow'
import { useInvoiceItemsSectionStore } from '../../../store'

export function LineItemPreviewActions({
  lineItem,
  setItemState
}: {
  lineItem: InvoiceLineItem
  setItemState: (state: 'edit' | 'preview') => void
}) {
  const { setEditState, setIsLoading } = useInvoiceCreationFlowContext(
    useShallow((state) => ({
      setEditState: state.setEditState,
      setIsLoading: state.setIsLoading
    }))
  )
  const { setLineItems, lineItems } = useInvoiceItemsSectionStore(
    useShallow((state) => ({
      setLineItems: state.setLineItems,
      lineItems: state.lineItems
    }))
  )
  const handleEdit = () => {
    setEditState({
      isEditing: true,
      section: 'items'
    })
    setItemState('edit')
  }

  const handleRemove = async () => {
    setIsLoading(true)

    // Optimistic update
    const previousLineItems = lineItems
    const newLineItems = previousLineItems.filter(
      (item) => item.uuid !== lineItem.uuid
    )
    setLineItems(newLineItems)

    const [error] = await deleteInvoiceLineItem({
      invoiceUuid: lineItem.invoice,
      lineItemUuid: lineItem.uuid
    })

    setIsLoading(false)

    if (error) {
      toast({
        title: 'Error deleting line item',
        description: error.message,
        variant: 'destructive'
      })

      // Rollback optimistic update
      setLineItems(previousLineItems)
    }
  }

  return (
    <div className="relative -right-2 inline-block">
      <Button
        variant="ghost"
        size="icon"
        className="size-7 h-fit w-fit px-2 py-1 hover:bg-transparent"
      >
        <Pencil className="size-3" />
      </Button>
      <div className="absolute -top-[1px] right-0 z-10 opacity-0 transition-opacity duration-200 hover:opacity-100">
        <div className="flex items-center">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="z-0 h-fit min-h-6 w-fit rounded-r-none border bg-white px-2 py-1 hover:border-red-200 hover:bg-white hover:text-red-700"
                onClick={handleRemove}
              >
                <Trash className="size-3" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Remove</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                onClick={handleEdit}
                variant="ghost"
                size="icon"
                className="z-0 h-fit min-h-6 w-fit rounded-l-none border bg-white px-2 py-1 hover:border-primary-40 hover:bg-white"
              >
                <Pencil className="size-3" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Edit</TooltipContent>
          </Tooltip>
        </div>
      </div>
    </div>
  )
}
