import { createInvoiceLineItem, updateInvoiceLineItem } from '@/actions/invoice'
import { TextButton } from '@/content/invoices/creation-flow/components/text-button'
import { useInvoiceCreationFlowContext } from '@/content/invoices/creation-flow/provider'
import { Button } from '@repo/ui/components/base/button'
import { toast } from '@repo/ui/hooks/use-toast'
import { format } from 'date-fns'
import { UseFormReturn } from 'react-hook-form'
import { useShallow } from 'zustand/shallow'
import { LineItemFormValues } from '.'
import { useInvoiceItemsSectionStore } from '../../../store'

type LineItemEditActionsProps = { invoiceUuid: string } & (
  | {
      mode: 'draft'
      setItemState?: never
      form: UseFormReturn<LineItemFormValues>
      lineItemUuid?: never
    }
  | {
      mode: 'real'
      setItemState: (state: 'edit' | 'preview') => void
      lineItemUuid: string
      form: UseFormReturn<LineItemFormValues>
    }
)

export function LineItemEditActions({
  mode,
  setItemState,
  form,
  lineItemUuid,
  invoiceUuid
}: LineItemEditActionsProps) {
  const { setEditState, setIsLoading } = useInvoiceCreationFlowContext(
    useShallow((state) => ({
      setEditState: state.setEditState,
      setIsLoading: state.setIsLoading
    }))
  )
  const { setDraftItem, setLineItems, lineItems } = useInvoiceItemsSectionStore(
    useShallow((state) => ({
      setDraftItem: state.setDraftItem,
      setLineItems: state.setLineItems,
      lineItems: state.lineItems
    }))
  )

  const { handleSubmit } = form

  const close = () => {
    setEditState({
      isEditing: false
    })
    mode === 'draft' ? setDraftItem(null) : setItemState('preview')
  }

  const save = async (data: LineItemFormValues) => {
    let error = null
    const serviceStartDate = data.serviceStartDate
      ? format(data.serviceStartDate, 'yyyy-MM-dd')
      : null
    const serviceEndDate = data.serviceEndDate
      ? format(data.serviceEndDate, 'yyyy-MM-dd')
      : null
    const amount = data.unitPrice * data.quantity
    // If the amount is negative, the discount amount should be 0
    // Otherwise, the discount amount should be the minimum of the discount amount and the amount.
    // Ej amount = 100, discountAmount = 150, final discountAmount = 100
    const discountAmount =
      amount < 0 ? 0 : Math.min(data.discountAmount ?? 0, amount)

    // Optimistic update
    const previousLineItems = lineItems
    if (mode === 'real') {
      // Remove the line item from the list
      const newLineItems = previousLineItems.filter(
        (item) => item.uuid !== lineItemUuid
      )
      setLineItems([
        ...newLineItems,
        {
          ...data,
          amount,
          discountAmount,
          displayOrder: data.displayOrder,
          uuid: lineItemUuid,
          invoice: invoiceUuid,
          serviceStartDate,
          serviceEndDate
        }
      ])
    } else {
      setLineItems([
        ...previousLineItems,
        {
          ...data,
          amount,
          discountAmount,
          displayOrder: (previousLineItems.at(-1)?.displayOrder ?? 0) + 1,
          uuid: crypto.randomUUID(),
          invoice: invoiceUuid,
          serviceStartDate,
          serviceEndDate
        }
      ])
    }

    // Real update
    setIsLoading(true)

    if (mode === 'real') {
      const [updateError] = await updateInvoiceLineItem({
        invoiceUuid,
        lineItemUuid,
        payload: {
          ...data,
          discountAmount,
          serviceStartDate,
          serviceEndDate
        }
      })
      error = updateError
    } else {
      const [createError] = await createInvoiceLineItem({
        invoiceUuid,
        payload: {
          ...data,
          displayOrder: (previousLineItems.at(-1)?.displayOrder ?? 0) + 1,
          serviceStartDate,
          discountAmount,
          serviceEndDate
        }
      })
      error = createError
    }
    setIsLoading(false)

    if (error) {
      toast({
        title: `Error ${mode === 'real' ? 'updating' : 'creating'} line item`,
        description: error.message,
        variant: 'destructive'
      })
      // Rollback optimistic update
      setLineItems(previousLineItems)
      return
    }
  }

  const handleSave = handleSubmit(async (data) => {
    save(data)
    close()
  })

  const handleSaveAndAddOther = handleSubmit(async (data) => {
    save(data)
    setEditState({
      isEditing: false
    })
    mode === 'real' && setItemState('preview')
    setDraftItem({ state: 'select' })
  })

  return (
    <div className="flex items-center justify-end gap-3">
      <TextButton type="button" onClick={close}>
        Cancel
      </TextButton>
      <Button variant="outline" type="submit" onClick={handleSaveAndAddOther}>
        Save and add another
      </Button>
      <Button type="submit" onClick={handleSave}>
        Save
      </Button>
    </div>
  )
}
