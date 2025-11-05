'use client'

import { Text } from '@/components/text'
import { useInvoiceCreationFlowContext } from '@/content/invoices/creation-flow/provider'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { PlanItem } from '@repo/core/api/entitlements'
import { Invoice } from '@repo/core/api/invoice'
import { FadeBox } from '@repo/ui/components/base/fade-box'
import { useEffect, useMemo } from 'react'
import { useShallow } from 'zustand/shallow'
import { SectionBox } from '../components/section-box'
import { InvoiceItemsSectionBreakdown } from './components/breakdown'
import { DraggableContainer } from './components/draggable-container'
import { InvoiceItemsSectionLineItem } from './components/line-item'
import {
  InvoiceItemsSectionSelector,
  InvoiceItemsSectionSelectorSkeleton
} from './components/line-item-selector'
import { InvoiceItemsSectionLineItemDraft } from './components/line-item/draft-item'
import { useInvoiceItemsSectionStore } from './store'

export function InvoiceItemsSection({
  invoice,
  planItems
}: {
  invoice?: Invoice
  planItems: PlanItem[]
}) {
  const editState = useInvoiceCreationFlowContext((state) => state.editState)
  const draftItem = useInvoiceItemsSectionStore((state) => state.draftItem)
  const { lineItems, setLineItems } = useInvoiceItemsSectionStore(
    useShallow((state) => ({
      lineItems: state.lineItems,
      setLineItems: state.setLineItems
    }))
  )

  useEffect(() => {
    setLineItems(invoice?.lineItems ?? [])
  }, [invoice?.lineItems, setLineItems])

  const orderedLineItems = useMemo(
    () =>
      lineItems.sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0)),
    [lineItems]
  )

  const hasLineItems = lineItems.length > 0 || draftItem

  return (
    <SectionBox
      header={
        <FadeBox isFade={editState.isEditing}>
          <Text variant="span" className="text-xl font-bold">
            Line items
          </Text>
          <Text variant="p" className="mt-2 text-muted-foreground">
            Add single, one-time items or products from your product catalog to
            this invoice.
          </Text>
        </FadeBox>
      }
    >
      {/* If there is no invoice we are in create mode */}
      {!invoice && <InvoiceItemsSectionSelector planItems={[]} />}
      {invoice && hasLineItems ? (
        <DraggableContainer invoice={invoice}>
          <div className="relative z-0">
            <div className="w-full pb-5">
              <SortableContext
                items={orderedLineItems.map((item) => item.uuid)}
                strategy={verticalListSortingStrategy}
              >
                <div className="flex flex-col gap-5">
                  {orderedLineItems.map((lineItem) => (
                    <InvoiceItemsSectionLineItem
                      invoice={invoice}
                      key={lineItem.uuid}
                      lineItem={lineItem}
                    />
                  ))}
                </div>
              </SortableContext>

              <InvoiceItemsSectionLineItemDraft
                planItems={planItems}
                invoice={invoice}
              />
            </div>

            <InvoiceItemsSectionBreakdown
              lineItems={lineItems}
              currency={invoice.currency}
            />
          </div>
        </DraggableContainer>
      ) : (
        invoice && (
          <InvoiceItemsSectionSelector
            planItems={planItems}
            invoice={invoice}
          />
        )
      )}
    </SectionBox>
  )
}

export function InvoiceItemsSectionSkeleton() {
  return (
    <SectionBox
      header={
        <FadeBox>
          <Text variant="span" className="text-xl font-bold">
            Line items
          </Text>
          <Text variant="p" className="mt-2 text-muted-foreground">
            Add single, one-time items or products from your product catalog to
            this invoice.
          </Text>
        </FadeBox>
      }
      isLoading={true}
    >
      <InvoiceItemsSectionSelectorSkeleton />
    </SectionBox>
  )
}
