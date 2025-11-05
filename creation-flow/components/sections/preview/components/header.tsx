import { Text } from '@/components/text'

export function InvoicePreviewSectionHeader() {
  return (
    <div className="flex items-center gap-2" id="invoice-preview-header">
      <Text variant="span" className="text-xl font-bold">
        Preview
      </Text>
    </div>
  )
}
