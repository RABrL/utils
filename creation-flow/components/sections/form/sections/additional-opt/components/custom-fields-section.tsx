'use client'

import { TextButton } from '@/content/invoices/creation-flow/components/text-button'
import { Button } from '@repo/ui/components/base/button'
import { CheckboxFormField, InputField } from '@repo/ui/components/form-fields'
import { Trash } from '@repo/ui/icons'
import { useCallback } from 'react'
import { UseFormReturn, useFieldArray } from 'react-hook-form'
import { useDebouncedCallback } from 'use-debounce'
import { AdditionalOptionsForm, AdditionalOptionsFormValues } from '../shared'

interface CustomField {
  fieldName: string
  fieldValue: string
}

interface CustomFieldsSectionProps {
  form: UseFormReturn<AdditionalOptionsFormValues>
  disabled?: boolean
  updateInvoice: (
    payload: AdditionalOptionsForm,
    errorTitle?: string
  ) => Promise<void>
}

export function CustomFieldsSection({
  form,
  disabled,
  updateInvoice
}: CustomFieldsSectionProps) {
  const { control, watch } = form

  // Field array for custom fields - extracted inside this component
  const { fields, append, remove, replace } = useFieldArray({
    control,
    name: 'customFields'
  })

  const hasCustomFields = watch('hasCustomFields')

  const addCustomField = () => {
    append({ fieldName: '', fieldValue: '' })
  }

  const handleUpdateInvoice = useCallback(
    (payload: AdditionalOptionsForm) => {
      updateInvoice(payload, 'Error updating custom fields')
    },
    [updateInvoice]
  )

  const removeCustomField = (index: number) => {
    remove(index)
    // Update immediately when removing fields
    const currentFields = form.getValues('customFields') || []
    if (currentFields.length === 0) {
      form.setValue('hasCustomFields', false)
    }
    const payload = hasCustomFields
      ? { customFields: currentFields.filter((_, i) => i !== index) }
      : { customFields: null }
    handleUpdateInvoice(payload)
  }

  const removeEmptyCustomFields = () => {
    const currentFields = form.getValues('customFields') || []
    const nonEmptyFields = currentFields.filter(
      (field: CustomField) =>
        field.fieldName.trim() !== '' || field.fieldValue.trim() !== ''
    )
    replace(nonEmptyFields)
    return nonEmptyFields
  }

  const handleCustomFieldsChange = useDebouncedCallback(() => {
    const payload = hasCustomFields
      ? { customFields: form.getValues('customFields') || [] }
      : { customFields: null }
    handleUpdateInvoice(payload)
  }, 1000)

  const handleHasCustomFieldsChange = (value: boolean) => {
    if (value) {
      // Remove empty custom fields first
      const nonEmptyFields = removeEmptyCustomFields()

      // If no custom fields exist after cleanup, add empty one
      if (nonEmptyFields.length === 0) {
        addCustomField()
        return
      }

      handleUpdateInvoice({ customFields: nonEmptyFields })
    } else {
      // When unchecking, clear custom fields
      handleUpdateInvoice({ customFields: [] })
    }
  }

  return (
    <div>
      <CheckboxFormField
        control={control}
        name="hasCustomFields"
        label="Custom fields"
        labelClassName="font-semibold"
        labelTooltip="Custom invoice fields let you include extra information, such as a purchase order number, in the header of an invoice PDF"
        disabled={disabled}
        onValueChange={handleHasCustomFieldsChange}
      />

      {hasCustomFields && (
        <div className="mt-4 flex flex-col gap-2 pl-6">
          <div className="flex flex-col gap-2">
            {fields.map((field, index) => (
              <div key={field.id} className="flex items-end gap-4">
                <InputField
                  control={control}
                  name={`customFields.${index}.fieldName`}
                  placeholder="Field name"
                  className="flex-auto"
                  disabled={disabled}
                  onValueChange={handleCustomFieldsChange}
                />
                <InputField
                  control={control}
                  name={`customFields.${index}.fieldValue`}
                  placeholder="Field value"
                  className="flex-auto"
                  disabled={disabled}
                  onValueChange={handleCustomFieldsChange}
                />
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => removeCustomField(index)}
                  className="shrink-0 p-0 hover:bg-transparent hover:text-red-700"
                  disabled={disabled}
                >
                  <Trash className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
          <TextButton onClick={addCustomField}>Add custom field</TextButton>
        </div>
      )}
    </div>
  )
}
