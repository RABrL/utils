'use client'

import { updateInvoiceLineItem } from '@/actions/invoice'
import { Text } from '@/components/text'
import { useInvoiceCreationFlowContext } from '@/content/invoices/creation-flow/provider'
import {
  closestCenter,
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors
} from '@dnd-kit/core'
import { Invoice, InvoiceLineItem } from '@repo/core/api/invoice'
import { toast } from '@repo/ui/hooks/use-toast'
import { useCallback, useState } from 'react'
import { useShallow } from 'zustand/shallow'
import { useInvoiceItemsSectionStore } from '../store'

export function DraggableContainer({
  children,
  invoice
}: {
  children: React.ReactNode
  invoice?: Invoice
}) {
  const { setLineItems, lineItems } = useInvoiceItemsSectionStore(
    useShallow((state) => ({
      setLineItems: state.setLineItems,
      lineItems: state.lineItems
    }))
  )
  const { setIsLoading, setIsDragging } = useInvoiceCreationFlowContext(
    useShallow((state) => ({
      setIsLoading: state.setIsLoading,
      setIsDragging: state.setIsDragging
    }))
  )
  const [activeLineItem, setActiveLineItem] = useState<InvoiceLineItem | null>(
    null
  )

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8
      }
    })
  )

  const handleDragStart = useCallback(
    (event: DragStartEvent) => {
      const activeItem = lineItems.find((item) => item.uuid === event.active.id)
      setActiveLineItem(activeItem || null)
    },
    [lineItems]
  )

  const handleDragCancel = useCallback(() => {
    setIsLoading(false)
    setIsDragging(false)
  }, [])

  const handleDragEnd = useCallback(
    async (event: DragEndEvent) => {
      setActiveLineItem(null)
      setIsLoading(true)
      setIsDragging(true)

      const { active, over } = event
      if (!over || !invoice) {
        handleDragCancel()
        return
      }

      if (active.id === over.id) {
        handleDragCancel()
        return
      }

      const oldIndex = lineItems.findIndex((item) => item.uuid === active.id)
      const newIndex = lineItems.findIndex((item) => item.uuid === over.id)

      if (oldIndex === -1 || newIndex === -1) {
        handleDragCancel()
        return
      }

      const reorderedItems = [...lineItems]
      const [removed] = reorderedItems.splice(oldIndex, 1)
      reorderedItems.splice(newIndex, 0, removed)

      // Update display order
      const updatedItems = reorderedItems.map((item, index) => ({
        ...item,
        displayOrder: index + 1
      }))

      // Optimistically update local state
      setLineItems(updatedItems)

      // Update the item that was moved
      const [error] = await updateInvoiceLineItem({
        invoiceUuid: invoice.uuid,
        lineItemUuid: removed.uuid,
        payload: {
          displayOrder: newIndex + 1
        }
      })

      handleDragCancel()

      if (error) {
        toast({
          title: 'Failed to reorder line items',
          description: error.message,
          variant: 'destructive'
        })
        // Revert optimistic update
        setLineItems(lineItems)
      }
    },
    [lineItems, setLineItems, invoice, setIsLoading]
  )

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      {children}
      <DragOverlay>
        {activeLineItem ? (
          <div className="rounded-lg border border-primary bg-white/90 p-4 shadow-lg">
            <div className="flex items-start justify-between gap-3">
              <div className="flex max-w-[400px] flex-col gap-1">
                <Text variant="span">
                  {activeLineItem.name} x {activeLineItem.quantity}
                </Text>
                <Text variant="p" className="text-xs text-muted-foreground">
                  {activeLineItem.description}
                </Text>
              </div>
              <Text variant="span" className="text-sm text-muted-foreground">
                Dragging...
              </Text>
            </div>
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  )
}
