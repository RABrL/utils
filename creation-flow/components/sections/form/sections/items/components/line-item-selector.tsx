import { Text } from '@/components/text'
import { useInvoiceCreationFlowContext } from '@/content/invoices/creation-flow/provider'
import { PlanItem } from '@repo/core/api/entitlements'
import { Invoice } from '@repo/core/api/invoice'
import { FadeBox } from '@repo/ui/components/base/fade-box'
import {
  ComboboxOption,
  InputCombobox
} from '@repo/ui/components/base/input-combobox'
import { Skeleton } from '@repo/ui/components/base/skeleton'
import { defaultLineItem, LineItemDraft } from '../shared'
import { useInvoiceItemsSectionStore } from '../store'

export function InvoiceItemsSectionSelector({
  planItems,
  autoFocus,
  isDraftMode = false,
  invoice
}: {
  planItems: PlanItem[]
  autoFocus?: boolean
  isDraftMode?: boolean
  invoice?: Invoice
}) {
  const editState = useInvoiceCreationFlowContext((state) => state.editState)
  const setEditState = useInvoiceCreationFlowContext(
    (state) => state.setEditState
  )
  const setDraftItem = useInvoiceItemsSectionStore(
    (state) => state.setDraftItem
  )

  const planItemOptions: ComboboxOption<{
    accountingItem?: string | null
  }>[] = planItems.map((planItem) => ({
    value: planItem.uuid,
    label: planItem.name || 'Unnamed item',
    additionalInfo: {
      accountingItem: planItem.accountingItem?.name
    }
  }))

  const changeToEditMode = (item: LineItemDraft) => {
    setEditState({
      isEditing: true,
      section: 'items'
    })
    setDraftItem({
      state: 'edit',
      item
    })
  }

  const handleSelect = (itemUuid: string) => {
    if (!invoice) return
    const planItem = planItems.find((planItem) => planItem.uuid === itemUuid)

    changeToEditMode({
      ...defaultLineItem(invoice),
      name: planItem?.name ?? '',
      description: planItem?.description ?? '',
      item: planItem?.accountingItem?.uuid ?? undefined,
      itemName: planItem?.accountingItem?.name ?? '',
      productTaxCode: planItem?.accountingItem?.productTaxCode ?? '',
      productCategory: planItem?.accountingItem?.productCategory ?? ''
    })
  }

  return (
    <div className="relative max-w-[332px]">
      <FadeBox isFade={editState.isEditing}>
        <InputCombobox
          autoFocus={autoFocus}
          options={planItemOptions}
          placeholder="Find or add an item"
          emptyMessage="No items found."
          disabled={!invoice}
          className="w-full"
          inputClassName="w-full"
          onSelect={handleSelect}
          createNewLabel={(inputValue) =>
            `Add ${inputValue.trim() && `"${inputValue}" as`} a new line item`
          }
          onCreateNew={(itemName) => {
            if (!invoice) return
            changeToEditMode({
              ...defaultLineItem(invoice),
              name: itemName
            })
          }}
          onBlur={() => {
            isDraftMode && setDraftItem(null)
          }}
          renderOption={(option) => (
            <div className="inline-flex items-center gap-2">
              <Text variant="span">{option.label}</Text>
              {option.additionalInfo?.accountingItem && (
                <Text variant="span" className="text-muted-foreground">
                  {option.additionalInfo.accountingItem}
                </Text>
              )}
            </div>
          )}
        />
      </FadeBox>
    </div>
  )
}

export function InvoiceItemsSectionSelectorSkeleton() {
  return (
    <div className="relative max-w-[332px]">
      <Skeleton className="h-10 w-full" />
    </div>
  )
}
