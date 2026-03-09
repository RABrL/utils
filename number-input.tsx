'use client'

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState
} from 'react'
import { cn, formatNumber } from '../../lib/utils'
import { Input } from './input'

// Helper to parse and sanitize number value
const parseAndSanitize = (rawValue: string, allowDecimals: boolean): number => {
  const parsedValue = rawValue.replace(/,/g, '')
  let numberValue = parseFloat(parsedValue)

  // Handle NaN
  if (Number.isNaN(numberValue)) {
    return 0
  }

  // Truncate to integer if decimals not allowed
  if (!allowDecimals) {
    numberValue = Math.floor(Math.abs(numberValue)) * (numberValue < 0 ? -1 : 1)
  }

  // Ensure 0 is never negative
  if (numberValue === 0 || Object.is(numberValue, -0)) {
    numberValue = 0
  }

  return numberValue
}

export interface NumberInputProps
  extends Omit<
    React.ComponentPropsWithoutRef<typeof Input>,
    'onChange' | 'value' | 'type'
  > {
  value?: number
  onValueChange?: (value?: number) => void
  /**
   * Boolean to allow negative numbers. If true, the input will allow negative numbers.
   * @default false
   */
  allowNegative?: boolean
  /**
   * Boolean to allow decimals. If true, the input will allow decimals.
   * @default false
   */
  allowDecimals?: boolean
  /**
   * The maximum number of decimals to allow. If not specified, the input will allow up to 10 decimals.
   * @default 10
   */
  maxDecimals?: number
  placeholder?: string
}

const NumberInput = forwardRef<HTMLInputElement, NumberInputProps>(
  (
    {
      value,
      onValueChange,
      allowNegative = false,
      allowDecimals = false,
      maxDecimals = 10,
      placeholder,
      className,
      ...rest
    },
    ref
  ) => {
    // Helper function to format number based on allowDecimals and maxDecimals
    const formatValue = (num: number) => {
      // Never allow negative zero
      const finalNum = num === 0 ? 0 : num

      // If decimals are not allowed, return the number as an integer
      if (!allowDecimals) {
        return Math.trunc(finalNum).toLocaleString('en-US')
      }

      // If maxDecimals is specified, use it for both min and max fraction digits
      if (maxDecimals !== undefined) {
        return formatNumber({
          num: finalNum,
          minimumFractionDigits: maxDecimals <= 2 ? maxDecimals : undefined,
          maximumFractionDigits: maxDecimals
        })
      }

      return formatNumber({ num: finalNum })
    }

    const defaultPlaceholder = allowDecimals
      ? maxDecimals === 1
        ? '0.0'
        : '0.00'
      : '0'

    const [stringValue, setStringValue] = useState<string>(
      formatValue(value ?? 0)
    )
    const inputRef = useRef<HTMLInputElement>(null)

    // Sync internal state when value prop, allowDecimals
    useEffect(() => {
      setStringValue(formatValue(value ?? 0))
    }, [value, allowDecimals, maxDecimals])

    // Combine refs
    useImperativeHandle(ref, () => inputRef.current!)

    // Helper to update value and trigger callbacks
    const updateValue = (newValue: number, cursorCallback?: () => void) => {
      const formattedValue = formatValue(newValue)
      setStringValue(formattedValue)
      onValueChange?.(newValue)

      if (cursorCallback) {
        queueMicrotask(cursorCallback)
      }
    }

    const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
      // Auto-select all content when allowDecimals is false
      if (!allowDecimals) {
        e.target.select()
      }
    }

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
      const input = e.currentTarget
      const value = input.value
      const cursorPosition = input.selectionStart || 0

      // Allow: delete, arrows, tab, escape, enter, home, end
      const allowedKeys = [
        'Delete',
        'ArrowLeft',
        'ArrowRight',
        'Tab',
        'Escape',
        'Enter',
        'Home',
        'End'
      ]

      // Allow common keyboard shortcuts
      if (e.metaKey || e.ctrlKey) {
        // Allow Cmd+A/Ctrl+A (select all), Cmd+C/Ctrl+C (copy), Cmd+V/Ctrl+V (paste), Cmd+X/Ctrl+X (cut)
        if (['a', 'c', 'v', 'x'].includes(e.key.toLowerCase())) {
          return // Allow default behavior for these shortcuts
        }
      }

      // Allow numbers and decimal point
      const isNumber = /^[0-9]$/.test(e.key)
      const isDecimal = e.key === '.' && !value.includes('.') && allowDecimals

      // Handle "." when decimal point already exists: jump cursor to decimal part
      if (e.key === '.' && allowDecimals && value.includes('.')) {
        e.preventDefault()
        const decimalIndex = value.indexOf('.')
        // Only move cursor if it's in the integer part (before or at the decimal point)
        if (cursorPosition <= decimalIndex) {
          input.setSelectionRange(decimalIndex + 1, decimalIndex + 1)
        }
        return
      }

      // Prevent typing more decimals than maxDecimals allows
      if (isNumber && allowDecimals && maxDecimals !== undefined) {
        const decimalIndex = value.indexOf('.')
        if (decimalIndex !== -1) {
          const decimalsAfterPoint = value.slice(decimalIndex + 1)
          const currentDecimals = decimalsAfterPoint.replace(/[^0-9]/g, '')

          // If cursor is after decimal point and we've reached maxDecimals
          if (
            cursorPosition > decimalIndex &&
            currentDecimals.length >= maxDecimals
          ) {
            // Only allow if we're replacing a digit (selection exists)
            if (input.selectionStart === input.selectionEnd) {
              // Calculate position within the decimal digits
              const positionInDecimals = cursorPosition - decimalIndex - 1

              // Check if we can still insert by replacing trailing zeros
              // Get the decimals after the current cursor position
              const decimalsAfterCursor =
                currentDecimals.slice(positionInDecimals)
              const hasTrailingZero = decimalsAfterCursor.includes('0')

              if (hasTrailingZero) {
                // Allow inserting by removing a trailing zero
                e.preventDefault()

                // Build the new decimal string
                const beforeCursor = currentDecimals.slice(
                  0,
                  positionInDecimals
                )
                const afterCursor = currentDecimals.slice(positionInDecimals)

                // Remove the last zero from the decimals
                const lastZeroIndex = afterCursor.lastIndexOf('0')
                const afterCursorWithoutZero =
                  afterCursor.slice(0, lastZeroIndex) +
                  afterCursor.slice(lastZeroIndex + 1)

                const newDecimals =
                  beforeCursor + e.key + afterCursorWithoutZero
                const beforeDecimal = value.slice(0, decimalIndex + 1)
                const newValue = beforeDecimal + newDecimals
                const numberValue = parseAndSanitize(newValue, allowDecimals)

                // Apply maxDecimals limitation
                const roundedValue = parseFloat(
                  numberValue.toFixed(maxDecimals)
                )

                updateValue(roundedValue, () => {
                  // Move cursor forward after the inserted digit
                  const formattedValue = formatValue(roundedValue)
                  const newDecimalIndex = formattedValue.indexOf('.')
                  if (newDecimalIndex !== -1) {
                    const newCursorPos =
                      newDecimalIndex + 1 + positionInDecimals + 1
                    input.setSelectionRange(newCursorPos, newCursorPos)
                  }
                })
                return
              }

              e.preventDefault()
              return
            }
          }
        }
      }

      // Prevent invalid characters
      const isMinusAllowed =
        e.key === '-' && allowNegative && cursorPosition === 0

      // Handle negative numbers
      if (isMinusAllowed) {
        e.preventDefault()

        // Only add negative sign if it doesn't already exist and value is not 0
        if (!value.startsWith('-')) {
          const newValue = `-${value}`
          const finalValue = parseAndSanitize(newValue, allowDecimals)

          // Don't allow negative zero
          if (finalValue === 0) {
            return // Do nothing
          }

          updateValue(finalValue, () => input.setSelectionRange(1, 1))
        }
        // If negative sign already exists, do nothing
        return
      }

      // Handle typing "0" specially
      if (e.key === '0') {
        // Typing 0 at the end -> ignore
        if (cursorPosition === value.length && allowDecimals) {
          e.preventDefault()
          return
        }

        if (
          value.startsWith('0.') &&
          (cursorPosition === 0 || cursorPosition === 1)
        ) {
          e.preventDefault()
          if (cursorPosition === 1) {
            queueMicrotask(() => {
              input.setSelectionRange(0, 0)
            })
          }
          return
        }
      }

      // Handle number input specially when cursor is near the leading 0
      // Only replace when we have a value like "0.00" or "0" and cursor is at position 0 or 1
      if (
        isNumber &&
        (value.startsWith('0.') || value.startsWith('0')) &&
        (cursorPosition === 0 || cursorPosition === 1)
      ) {
        e.preventDefault()

        // Replace the leading 0 with the pressed number
        const newValue = e.key + value.slice(1)
        const numberValue = parseAndSanitize(newValue, allowDecimals)

        updateValue(numberValue, () => input.setSelectionRange(1, 1))
        return
      }

      // Handle backspace specially
      if (e.key === 'Backspace') {
        // If there's a selection, allow default behavior to delete the selection
        if (input.selectionStart !== input.selectionEnd) {
          return // Let browser handle selection deletion
        }

        e.preventDefault()

        const decimalIndex = value.indexOf('.')

        // Special case: cursor is right after the decimal point
        if (decimalIndex !== -1 && cursorPosition === decimalIndex + 1) {
          // Instead of deleting the decimal point, delete the digit before it
          if (decimalIndex > 0) {
            const newValue =
              value.slice(0, decimalIndex - 1) + value.slice(decimalIndex)
            const newNumberValue = parseAndSanitize(newValue, allowDecimals)

            updateValue(newNumberValue, () => {
              const formattedValue = formatValue(newNumberValue)
              const newDecimalIndex = formattedValue.indexOf('.')
              if (newDecimalIndex !== -1) {
                input.setSelectionRange(newDecimalIndex, newDecimalIndex)
              }
            })
          }
          return
        }

        // Special case: cursor is right after a comma
        const commaIndex = value.lastIndexOf(',', cursorPosition - 1)
        if (commaIndex !== -1 && cursorPosition === commaIndex + 1) {
          // Delete the digit before the comma
          if (commaIndex > 0) {
            const newValue =
              value.slice(0, commaIndex - 1) + value.slice(commaIndex)
            const newNumberValue = parseAndSanitize(newValue, allowDecimals)

            updateValue(newNumberValue, () => {
              const formattedValue = formatValue(newNumberValue)

              // If we deleted the first digit, cursor goes to start
              if (commaIndex === 1) {
                input.setSelectionRange(0, 0)
              } else {
                // For other positions, maintain relative position
                const newPosition = Math.min(
                  cursorPosition - 2,
                  formattedValue.length
                )
                input.setSelectionRange(newPosition, newPosition)
              }
            })
          }
          return
        }

        // Normal backspace: delete character and move cursor to the right
        if (cursorPosition > 0) {
          const charToDelete = value[cursorPosition - 1]

          if (charToDelete && /[0-9-]/.test(charToDelete)) {
            const newValue =
              value.slice(0, cursorPosition - 1) + value.slice(cursorPosition)
            const newNumberValue = parseAndSanitize(newValue, allowDecimals)

            updateValue(newNumberValue, () => {
              const formattedValue = formatValue(newNumberValue)

              // Count how many digits/decimals were BEFORE the cursor (ignoring commas)
              const digitsBeforeCursor = value
                .slice(0, cursorPosition - 1) // -1 because we deleted one char
                .replace(/[^0-9.-]/g, '').length

              // Special case: if we deleted the first digit, cursor goes to position 0
              if (digitsBeforeCursor === 0) {
                input.setSelectionRange(0, 0)
                return
              }

              // Find equivalent position in new formatted value
              let newPosition = 0
              let digitCount = 0

              for (let i = 0; i < formattedValue.length; i++) {
                const char = formattedValue[i]
                if (char && /[0-9.-]/.test(char)) {
                  digitCount++
                  if (digitCount >= digitsBeforeCursor) {
                    newPosition = i + 1
                    break
                  }
                }
              }

              // Ensure position is valid
              newPosition = Math.max(
                0,
                Math.min(newPosition, formattedValue.length)
              )

              input.setSelectionRange(newPosition, newPosition)
            })
          } else {
            // If deleting a non-digit (like comma), just move cursor left
            queueMicrotask(() => {
              input.setSelectionRange(cursorPosition - 1, cursorPosition - 1)
            })
          }
        }

        return
      }

      if (!allowedKeys.includes(e.key) && !isNumber && !isDecimal) {
        e.preventDefault()
      }
    }

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const input = e.target
      const value = input.value
      const cursorPosition = input.selectionStart || 0

      // Handle empty input (from cut/clear operations)
      if (value === '' || value.trim() === '') {
        updateValue(0, () => input.setSelectionRange(0, 0))
        return
      }

      let numberValue = parseAndSanitize(value, allowDecimals)

      // Apply maxDecimals limitation if specified
      if (allowDecimals && maxDecimals !== undefined && maxDecimals >= 0) {
        numberValue = parseFloat(numberValue.toFixed(maxDecimals))
      }

      updateValue(numberValue, () => {
        const formattedValue = formatValue(numberValue)

        // Calculate how many digits and decimals are before the cursor (ignoring commas)
        const digitsBeforeCursor = value
          .slice(0, cursorPosition)
          .replace(/[^0-9.]/g, '').length

        // Find the equivalent position in the new formatted value
        let newPosition = 0
        let digitCount = 0

        for (let i = 0; i < formattedValue.length; i++) {
          const char = formattedValue[i]
          if (char && /[0-9.]/.test(char)) {
            digitCount++
            if (digitCount >= digitsBeforeCursor) {
              newPosition = i + 1
              break
            }
          }
        }

        // Ensure position doesn't exceed string length and is at least 0
        newPosition = Math.max(0, Math.min(newPosition, formattedValue.length))

        input.setSelectionRange(newPosition, newPosition)
      })
    }

    return (
      <Input
        ref={inputRef}
        type="text"
        value={stringValue}
        className={cn('[--ring:var(--primary-40)]', className)}
        placeholder={placeholder ?? defaultPlaceholder}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        onFocus={handleFocus}
        data-testid="number-input"
        {...rest}
      />
    )
  }
)

NumberInput.displayName = 'NumberInput'

export { NumberInput }
