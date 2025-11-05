'use client'

import {
  CheckboxFormField,
  TextareaField
} from '@repo/ui/components/form-fields'
import { useCallback } from 'react'
import { UseFormReturn } from 'react-hook-form'
import { useDebouncedCallback } from 'use-debounce'
import { AdditionalOptionsForm, AdditionalOptionsFormValues } from '../shared'

interface AddNotesSectionProps {
  form: UseFormReturn<AdditionalOptionsFormValues>
  updateInvoice: (
    payload: AdditionalOptionsForm,
    errorTitle?: string
  ) => Promise<void>
  disabled?: boolean
}

export function AddNotesSection({
  form,
  disabled,
  updateInvoice
}: AddNotesSectionProps) {
  const { control, watch } = form

  const hasNotes = watch('hasNotes')

  const handleUpdateInvoice = useCallback(
    (payload: AdditionalOptionsForm) => {
      updateInvoice(payload, 'Error updating notes')
    },
    [updateInvoice]
  )

  const handleNotesChange = useDebouncedCallback((value: string) => {
    handleUpdateInvoice({ notes: value })
  }, 1000)

  const handleHasNotesChange = useCallback(
    (value: boolean) => {
      if (!value) handleUpdateInvoice({ notes: null })
    },
    [handleUpdateInvoice]
  )

  return (
    <div>
      <CheckboxFormField
        control={control}
        name="hasNotes"
        label="Notes"
        labelClassName="font-semibold"
        disabled={disabled}
        onValueChange={handleHasNotesChange}
      />

      {hasNotes && (
        <TextareaField
          control={control}
          name="notes"
          placeholder="Notes - any relevant information not covered, additional terms, etc."
          className="mt-4 pl-6"
          disabled={disabled}
          onValueChange={handleNotesChange}
        />
      )}
    </div>
  )
}
