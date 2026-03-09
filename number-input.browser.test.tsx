import { fireEvent, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { NumberInput } from './number-input'

// Helper to get the correct modifier key based on platform
const getModifierKey = () => {
  const platform = navigator.platform.toLowerCase()
  const isMac = platform.includes('mac')
  return isMac ? 'Meta' : 'Control'
}

// Helper to detect Safari/WebKit (not Chromium-based browsers)
const isSafari = () => {
  const ua = navigator.userAgent.toLowerCase()
  return (
    ua.includes('safari') && !ua.includes('chrome') && !ua.includes('chromium')
  )
}

describe('NumberInput', () => {
  describe('Initial Zero Replacement', () => {
    it('replaces leading 0 when typing at the beginning', async () => {
      const onValueChange1 = vi.fn()
      const onValueChange2 = vi.fn()
      const screen = render(
        <>
          <NumberInput
            data-testid="number-input-decimal"
            value={0}
            onValueChange={onValueChange1}
            allowDecimals
          />
          <NumberInput
            data-testid="number-input-no-decimal"
            value={0}
            onValueChange={onValueChange2}
          />
        </>
      )

      const decimalInput = screen
        .getByTestId('number-input-decimal')
        .element() as HTMLInputElement
      const noDecimalInput = screen
        .getByTestId('number-input-no-decimal')
        .element() as HTMLInputElement

      expect(decimalInput).toHaveValue('0.00')
      expect(noDecimalInput).toHaveValue('0')

      // Click at position 0 and type
      await userEvent.click(decimalInput)
      decimalInput.setSelectionRange(0, 0)
      await userEvent.keyboard('1')

      expect(decimalInput).toHaveValue('1.00')
      expect(onValueChange1).toHaveBeenCalledWith(1)
      expect(decimalInput.selectionStart).toBe(1)
      expect(decimalInput.selectionEnd).toBe(1)

      // No decimal input
      await userEvent.click(noDecimalInput)
      noDecimalInput.setSelectionRange(0, 0)
      await userEvent.keyboard('1')

      expect(noDecimalInput).toHaveValue('1')
      expect(onValueChange2).toHaveBeenCalledWith(1)
      expect(noDecimalInput.selectionStart).toBe(1)
      expect(noDecimalInput.selectionEnd).toBe(1)
    })

    it('replaces leading 0 when cursor is at position 1', async () => {
      const onValueChange1 = vi.fn()
      const onValueChange2 = vi.fn()
      const screen = render(
        <>
          <NumberInput
            data-testid="number-input-decimal"
            value={0}
            onValueChange={onValueChange1}
            allowDecimals
          />
          <NumberInput
            data-testid="number-input-no-decimal"
            value={0}
            onValueChange={onValueChange2}
          />
        </>
      )

      const decimalInput = screen
        .getByTestId('number-input-decimal')
        .element() as HTMLInputElement
      expect(decimalInput).toHaveValue('0.00')
      const noDecimalInput = screen
        .getByTestId('number-input-no-decimal')
        .element() as HTMLInputElement
      expect(noDecimalInput).toHaveValue('0')

      // Decimal input
      // Position cursor after the 0 and type
      await userEvent.click(decimalInput)
      decimalInput.setSelectionRange(1, 1)
      await userEvent.keyboard('5')

      expect(decimalInput).toHaveValue('5.00')
      expect(onValueChange1).toHaveBeenCalledWith(5)
      expect(decimalInput.selectionStart).toBe(1)
      expect(decimalInput.selectionEnd).toBe(1)

      // No decimal input
      await userEvent.click(noDecimalInput)
      noDecimalInput.setSelectionRange(1, 1)
      await userEvent.keyboard('5')

      expect(noDecimalInput).toHaveValue('5')
      expect(onValueChange2).toHaveBeenCalledWith(5)
      expect(noDecimalInput.selectionStart).toBe(1)
      expect(noDecimalInput.selectionEnd).toBe(1)
    })

    it('does not replace 0 in other positions', async () => {
      const onValueChange1 = vi.fn()
      const onValueChange2 = vi.fn()
      const screen = render(
        <>
          <NumberInput
            data-testid="number-input-decimal"
            value={100.5}
            onValueChange={onValueChange1}
            allowDecimals
          />
          <NumberInput
            value={100}
            data-testid="number-input-no-decimal"
            onValueChange={onValueChange2}
          />
        </>
      )

      const decimalInput = screen
        .getByTestId('number-input-decimal')
        .element() as HTMLInputElement
      expect(decimalInput).toHaveValue('100.50')
      const noDecimalInput = screen
        .getByTestId('number-input-no-decimal')
        .element() as HTMLInputElement
      expect(noDecimalInput).toHaveValue('100')

      // Position cursor in the middle and type
      await userEvent.click(decimalInput)
      decimalInput.setSelectionRange(2, 2)
      await userEvent.keyboard('7')

      expect(decimalInput).toHaveValue('1,070.50')
      expect(onValueChange1).toHaveBeenCalledWith(1070.5)

      // No decimal input
      await userEvent.click(noDecimalInput)
      noDecimalInput.setSelectionRange(2, 2)
      await userEvent.keyboard('7')

      // Should allow normal deletion of selection
      expect(noDecimalInput).toHaveValue('1,070')
      expect(onValueChange2).toHaveBeenCalledWith(1070)
    })

    it('replaces leading 0 when cursor is at position 1 and has decimals', async () => {
      const onValueChange = vi.fn()
      const screen = render(
        <NumberInput
          value={0.00123}
          onValueChange={onValueChange}
          allowDecimals
        />
      )

      const input = screen
        .getByTestId('number-input')
        .element() as HTMLInputElement
      expect(input).toHaveValue('0.00123')

      // Decimal input
      // Position cursor after the 0 and type
      await userEvent.click(input)
      input.setSelectionRange(1, 1)
      await userEvent.keyboard('5')

      expect(input).toHaveValue('5.00123')
      expect(onValueChange).toHaveBeenCalledWith(5.00123)
      expect(input.selectionStart).toBe(1)
      expect(input.selectionEnd).toBe(1)
    })
  })

  describe('Decimal Point Protection', () => {
    it('prevents deletion of decimal point when cursor is right after it', async () => {
      const onValueChange = vi.fn()
      const screen = render(
        <NumberInput value={1200} onValueChange={onValueChange} allowDecimals />
      )

      const input = screen
        .getByTestId('number-input')
        .element() as HTMLInputElement
      expect(input).toHaveValue('1,200.00')

      // Position cursor right after the decimal point
      await userEvent.click(input)
      const decimalIndex = input.value.indexOf('.')
      input.setSelectionRange(decimalIndex + 1, decimalIndex + 1)
      await userEvent.keyboard('{Backspace}')

      // Should delete the digit before the decimal, not the decimal itself
      expect(input).toHaveValue('120.00')
      expect(onValueChange).toHaveBeenCalledWith(120)
      expect(input.selectionStart).toBe(3)
    })

    it('allows normal backspace behavior when cursor is not after decimal', async () => {
      const onValueChange = vi.fn()
      const screen = render(
        <NumberInput
          value={1234.56}
          onValueChange={onValueChange}
          allowDecimals
        />
      )

      const input = screen
        .getByTestId('number-input')
        .element() as HTMLInputElement
      expect(input).toHaveValue('1,234.56')

      // Position cursor at the end
      await userEvent.click(input)
      input.setSelectionRange(input.value.length, input.value.length)

      // Press backspace
      await userEvent.keyboard('{Backspace}')

      // Should delete the last digit normally
      expect(input).toHaveValue('1,234.50')
      expect(onValueChange).toHaveBeenCalledWith(1234.5)
    })
  })

  describe('Comma Handling', () => {
    it('handles backspace after comma correctly - first digit case', async () => {
      const onValueChange = vi.fn()
      const screen = render(
        <NumberInput value={1302} onValueChange={onValueChange} allowDecimals />
      )

      const input = screen
        .getByTestId('number-input')
        .element() as HTMLInputElement
      expect(input).toHaveValue('1,302.00')

      // Position cursor right after the comma
      await userEvent.click(input)
      const commaIndex = input.value.indexOf(',')
      input.setSelectionRange(commaIndex + 1, commaIndex + 1)

      // Press backspace
      await userEvent.keyboard('{Backspace}')

      // Should delete the digit before comma and position cursor at start
      expect(input).toHaveValue('302.00')
      expect(onValueChange).toHaveBeenCalledWith(302)
      expect(input.selectionStart).toBe(0)
    })

    it('handles comma deletion for non-first digit', async () => {
      const onValueChange = vi.fn()
      const screen = render(
        <NumberInput
          value={12302}
          onValueChange={onValueChange}
          allowDecimals
        />
      )

      const input = screen
        .getByTestId('number-input')
        .element() as HTMLInputElement
      expect(input.value).toBe('12,302.00')

      // Position cursor right after the comma
      await userEvent.click(input)
      const commaIndex = input.value.indexOf(',')
      const cursorPosition = commaIndex + 1
      input.setSelectionRange(cursorPosition, cursorPosition)

      // Press backspace
      await userEvent.keyboard('{Backspace}')

      // Should delete the digit before comma
      expect(input.value).toBe('1,302.00')
      expect(onValueChange).toHaveBeenCalledWith(1302)
      expect(input.selectionStart).toBe(cursorPosition - 2)
    })

    it('does not interfere when cursor is not after comma', async () => {
      const onValueChange = vi.fn()
      const screen = render(
        <NumberInput
          value={1234.56}
          onValueChange={onValueChange}
          allowDecimals
        />
      )

      const input = screen
        .getByTestId('number-input')
        .element() as HTMLInputElement
      expect(input).toHaveValue('1,234.56')

      // Position cursor in the decimal part (not after comma)
      await userEvent.click(input)
      input.setSelectionRange(5, 5) // After the decimal point

      // Press backspace
      await userEvent.keyboard('{Backspace}')

      // Should handle normally, not apply comma logic
      expect(input).toHaveValue('123.56')
      expect(onValueChange).toHaveBeenCalledWith(123.56)
      expect(input.selectionStart).toBe(3) // Cursor should be at "123|.56"
    })

    it('maintains correct cursor position when comma disappears after deletion', async () => {
      const onValueChange = vi.fn()
      const screen = render(
        <NumberInput
          value={1234}
          onValueChange={onValueChange}
          allowDecimals={true}
        />
      )

      const input = screen
        .getByTestId('number-input')
        .element() as HTMLInputElement

      expect(input).toHaveValue('1,234.00')

      // Position cursor after "3" in "1,23|4.00"
      await userEvent.click(input)
      input.setSelectionRange(4, 4)

      // Press backspace to delete "3"
      await userEvent.keyboard('{Backspace}')

      // Should result in "124.00" with cursor at position 2 (after "12")
      expect(input).toHaveValue('124.00')
      expect(input.selectionStart).toBe(2) // Cursor after "12|4.00"
    })

    it('handles cursor position when deleting digit causes comma removal - multiple scenarios', async () => {
      const onValueChange = vi.fn()
      const screen = render(
        <NumberInput
          value={12345}
          onValueChange={onValueChange}
          allowDecimals={true}
        />
      )

      const input = screen
        .getByTestId('number-input')
        .element() as HTMLInputElement

      expect(input).toHaveValue('12,345.00')

      // Position cursor after "2" in "12,|345.00"
      await userEvent.click(input)
      input.setSelectionRange(3, 3)

      // Press backspace to delete "2"
      await userEvent.keyboard('{Backspace}')

      // Should result in "1,345.00" with cursor after "1"
      expect(input).toHaveValue('1,345.00')
      expect(input.selectionStart).toBe(1) // Cursor after "1|,345.00"
    })

    it('handles cursor position when deleting causes comma to disappear completely', async () => {
      const onValueChange = vi.fn()
      const screen = render(
        <NumberInput
          value={9999}
          onValueChange={onValueChange}
          allowDecimals={true}
        />
      )

      const input = screen
        .getByTestId('number-input')
        .element() as HTMLInputElement

      expect(input).toHaveValue('9,999.00')

      // Delete the first 9: "9|,999.00" -> backspace
      await userEvent.click(input)
      input.setSelectionRange(1, 1)
      await userEvent.keyboard('{Backspace}')

      // Should result in "999.00" without comma
      expect(input).toHaveValue('999.00')
      expect(input.selectionStart).toBe(0) // Cursor at beginning
    })
  })

  describe('Selection and Deletion', () => {
    it('allows backspace with text selection', async () => {
      const onValueChange1 = vi.fn()
      const onValueChange2 = vi.fn()
      const screen = render(
        <>
          <NumberInput
            data-testid="number-input-decimal"
            value={1234.56}
            onValueChange={onValueChange1}
            allowDecimals
          />
          <NumberInput
            data-testid="number-input-no-decimal"
            value={1234}
            onValueChange={onValueChange2}
          />
        </>
      )

      const decimalInput = screen
        .getByTestId('number-input-decimal')
        .element() as HTMLInputElement
      expect(decimalInput).toHaveValue('1,234.56')
      const noDecimalInput = screen
        .getByTestId('number-input-no-decimal')
        .element() as HTMLInputElement
      expect(noDecimalInput).toHaveValue('1,234')

      // Decimal input
      // Select part of the text (select "234")
      await userEvent.click(decimalInput)
      decimalInput.setSelectionRange(2, 5)

      // Press backspace to delete selection
      await userEvent.keyboard('{Backspace}')

      // Should allow normal deletion of selection
      expect(decimalInput).toHaveValue('1.56')
      expect(onValueChange1).toHaveBeenCalledWith(1.56)

      // No decimal input
      await userEvent.click(noDecimalInput)
      noDecimalInput.setSelectionRange(2, 5)
      await userEvent.keyboard('{Backspace}')

      // Should allow normal deletion of selection
      expect(noDecimalInput).toHaveValue('1')
      expect(onValueChange2).toHaveBeenCalledWith(1)
    })

    it('handles Cmd+A and backspace (select all and delete)', async () => {
      const onValueChange1 = vi.fn()
      const onValueChange2 = vi.fn()
      const screen = render(
        <>
          <NumberInput
            data-testid="number-input-decimal"
            value={1234.56}
            onValueChange={onValueChange1}
            allowDecimals
          />
          <NumberInput
            data-testid="number-input-no-decimal"
            value={1234}
            onValueChange={onValueChange2}
          />
        </>
      )

      const decimalInput = screen
        .getByTestId('number-input-decimal')
        .element() as HTMLInputElement
      expect(decimalInput).toHaveValue('1,234.56')
      const noDecimalInput = screen
        .getByTestId('number-input-no-decimal')
        .element() as HTMLInputElement
      expect(noDecimalInput).toHaveValue('1,234')

      // Select all text (Cmd+A or Ctrl+A depending on OS)
      const modifierKey = getModifierKey()

      // Decimal input
      await userEvent.click(decimalInput)
      await userEvent.keyboard(`{${modifierKey}>}a{/${modifierKey}}`)
      await userEvent.keyboard('{Backspace}')

      // Should reset to 0.00
      expect(decimalInput).toHaveValue('0.00')
      expect(onValueChange1).toHaveBeenCalledWith(0)

      // No decimal input
      await userEvent.click(noDecimalInput)
      await userEvent.keyboard(`{${modifierKey}>}a{/${modifierKey}}`)
      await userEvent.keyboard('{Backspace}')

      // Should reset to 0
      expect(noDecimalInput).toHaveValue('0')
      expect(onValueChange2).toHaveBeenCalledWith(0)
    })

    it('handles cut operations correctly', async () => {
      const onValueChange1 = vi.fn()
      const onValueChange2 = vi.fn()
      const screen = render(
        <>
          <NumberInput
            data-testid="number-input-decimal"
            value={1234.56}
            onValueChange={onValueChange1}
            allowDecimals
          />
          <NumberInput
            data-testid="number-input-no-decimal"
            value={1234}
            onValueChange={onValueChange2}
          />
        </>
      )

      const decimalInput = screen
        .getByTestId('number-input-decimal')
        .element() as HTMLInputElement
      expect(decimalInput).toHaveValue('1,234.56')
      const noDecimalInput = screen
        .getByTestId('number-input-no-decimal')
        .element() as HTMLInputElement
      expect(noDecimalInput).toHaveValue('1,234')

      // Simulate cut operation by changing to empty value
      await userEvent.tripleClick(decimalInput)
      await userEvent.cut()

      // Should reset to 0.00, not NaN
      expect(decimalInput).toHaveValue('0.00')
      expect(onValueChange1).toHaveBeenCalledWith(0)

      // No decimal input
      await userEvent.tripleClick(noDecimalInput)
      await userEvent.cut()

      expect(noDecimalInput).toHaveValue('0')
      expect(onValueChange2).toHaveBeenCalledWith(0)
    })
  })

  describe('Keyboard Shortcuts', () => {
    it('allows select all (Cmd+A on Mac / Ctrl+A on Windows/Linux)', async () => {
      const screen = render(<NumberInput value={1234.56} />)

      const input = screen
        .getByTestId('number-input')
        .element() as HTMLInputElement

      // Should not prevent select all shortcut
      const modifierKey = getModifierKey()
      await userEvent.type(input, `{${modifierKey}>}a{/${modifierKey}}`)

      expect(input.selectionStart).toBe(0)
      expect(input.selectionEnd).toBe(input.value.length)
    })

    // Safari have more stricte clipboard API, so we skip this test for Safari
    it.skipIf(isSafari())('allows copy, paste, and cut shortcuts', async () => {
      const onValueChange = vi.fn()
      const screen = render(
        <NumberInput
          value={1234.56}
          onValueChange={onValueChange}
          allowDecimals
        />
      )

      const input = screen
        .getByTestId('number-input')
        .element() as HTMLInputElement

      // Test Cmd+C (copy)
      await userEvent.tripleClick(input)
      await userEvent.copy()
      const clipboardAfterCopy = await navigator.clipboard.readText()
      expect(clipboardAfterCopy).toBe('1,234.56')

      // Test Cmd+V (paste)
      // Clear the input first
      await userEvent.clear(input)
      expect(input).toHaveValue('0.00')

      // Paste the copied value
      await userEvent.paste()
      expect(input).toHaveValue('1,234.56')

      // Test Cmd+X (cut)
      // Clear clipboard first
      await navigator.clipboard.writeText('')
      const clipboardBeforeCut = await navigator.clipboard.readText()
      expect(clipboardBeforeCut).toBe('')

      // Select all and cut
      await userEvent.tripleClick(input)
      await userEvent.cut()

      // Input should be empty (0.00)
      expect(input).toHaveValue('0.00')
      expect(onValueChange).toHaveBeenCalledWith(0)

      // Clipboard should have the cut value
      const clipboardAfterCut = await navigator.clipboard.readText()
      expect(clipboardAfterCut).toBe('1,234.56')

      // clean clipboard
      await navigator.clipboard.writeText('')
    })
  })

  describe('Number Formatting', () => {
    it('formats numbers with commas for thousands', async () => {
      const onValueChange = vi.fn()
      const screen = render(
        <NumberInput value={0} onValueChange={onValueChange} allowDecimals />
      )

      const input = screen
        .getByTestId('number-input')
        .element() as HTMLInputElement

      // Type a large number
      await userEvent.click(input)
      input.setSelectionRange(0, 0)
      await userEvent.keyboard('1234567{ArrowRight}89')

      expect(input).toHaveValue('1,234,567.89')
      expect(onValueChange).toHaveBeenCalledWith(1234567.89)
    })

    it('maintains at least 2 decimal places', async () => {
      const onValueChange = vi.fn()
      const screen = render(
        <NumberInput value={0} onValueChange={onValueChange} allowDecimals />
      )

      const input = screen
        .getByTestId('number-input')
        .element() as HTMLInputElement

      await userEvent.click(input)
      input.setSelectionRange(0, 0)
      await userEvent.keyboard('100')

      expect(input).toHaveValue('100.00')
      expect(onValueChange).toHaveBeenCalledWith(100)
    })

    it('preserves cursor position during formatting', async () => {
      const onValueChange = vi.fn()
      const screen = render(
        <NumberInput value={300} onValueChange={onValueChange} />
      )

      const input = screen
        .getByTestId('number-input')
        .element() as HTMLInputElement
      expect(input).toHaveValue('300')

      // Place cursor and add a digit to make it "3000"
      await userEvent.click(input)
      input.setSelectionRange(2, 2) // After "30"
      await userEvent.keyboard('0')

      // Should format to "3,000" and preserve relative cursor position
      expect(input).toHaveValue('3,000')
      expect(input.selectionStart).toBe(4)
    })

    it('handles very large numbers', async () => {
      const onValueChange = vi.fn()
      const screen = render(
        <NumberInput value={0} onValueChange={onValueChange} allowDecimals />
      )

      const input = screen
        .getByTestId('number-input')
        .element() as HTMLInputElement

      await userEvent.click(input)
      input.setSelectionRange(0, 0)
      await userEvent.keyboard('999999999')

      expect(input).toHaveValue('999,999,999.00')
      expect(onValueChange).toHaveBeenCalledWith(999999999)
    })

    it('handles numbers with many decimal places', async () => {
      const onValueChange = vi.fn()
      const screen = render(
        <NumberInput value={0} onValueChange={onValueChange} allowDecimals />
      )

      const input = screen
        .getByTestId('number-input')
        .element() as HTMLInputElement

      await userEvent.click(input)
      input.setSelectionRange(0, 0)
      await userEvent.keyboard('123{ArrowRight}123456789')

      expect(input).toHaveValue('123.123456789')
      expect(onValueChange).toHaveBeenCalledWith(123.123456789)
    })
  })

  describe('Input Validation', () => {
    it('prevents non-numeric characters', async () => {
      const screen = render(<NumberInput value={0} />)

      const input = screen
        .getByTestId('number-input')
        .element() as HTMLInputElement

      // Should prevent letters
      await userEvent.type(input, 'a')

      expect(input).toHaveValue('0')
    })

    it('allows numeric characters', async () => {
      const screen = render(<NumberInput value={0} allowDecimals />)

      const input = screen
        .getByTestId('number-input')
        .element() as HTMLInputElement

      // Should allow numbers
      await userEvent.click(input)
      input.setSelectionRange(0, 0)
      await userEvent.keyboard('5')

      expect(input).toHaveValue('5.00')
    })

    it('allows only one decimal point', async () => {
      const screen = render(<NumberInput value={123.45} allowDecimals />)

      const input = screen
        .getByTestId('number-input')
        .element() as HTMLInputElement

      // Should prevent second decimal point
      await userEvent.type(input, '.')
      expect(input).toHaveValue('123.45')
    })

    it("moves cursor to decimal part when pressing '.' from integer part", async () => {
      const screen = render(<NumberInput value={123.45} allowDecimals />)

      const input = screen
        .getByTestId('number-input')
        .element() as HTMLInputElement

      expect(input).toHaveValue('123.45')

      // Place cursor in the integer part (before the decimal point)
      await userEvent.click(input)
      input.setSelectionRange(1, 1) // After "1" in "123.45"
      await userEvent.keyboard('.')

      // Value should remain the same
      expect(input).toHaveValue('123.45')

      // Cursor should jump to right after the decimal point
      const decimalIndex = input.value.indexOf('.')
      expect(input.selectionStart).toBe(decimalIndex + 1)
      expect(input.selectionEnd).toBe(decimalIndex + 1)
    })

    it("does nothing when pressing '.' while cursor is already in decimal part", async () => {
      const screen = render(<NumberInput value={123.45} allowDecimals />)

      const input = screen
        .getByTestId('number-input')
        .element() as HTMLInputElement

      expect(input).toHaveValue('123.45')

      // Place cursor in the decimal part (after the decimal point)
      await userEvent.click(input)
      const decimalIndex = input.value.indexOf('.')
      input.setSelectionRange(decimalIndex + 2, decimalIndex + 2) // After "4" in "123.45"
      await userEvent.keyboard('.')

      // Value should remain the same
      expect(input).toHaveValue('123.45')

      // Cursor should stay where it was
      expect(input.selectionStart).toBe(decimalIndex + 2)
      expect(input.selectionEnd).toBe(decimalIndex + 2)
    })

    it("moves cursor to decimal part when pressing '.' at the decimal point position", async () => {
      const screen = render(<NumberInput value={500} allowDecimals />)

      const input = screen
        .getByTestId('number-input')
        .element() as HTMLInputElement

      expect(input).toHaveValue('500.00')

      // Place cursor right at the decimal point
      await userEvent.click(input)
      const decimalIndex = input.value.indexOf('.')
      input.setSelectionRange(decimalIndex, decimalIndex)
      await userEvent.keyboard('.')

      // Value should remain the same
      expect(input).toHaveValue('500.00')

      // Cursor should jump to right after the decimal point
      expect(input.selectionStart).toBe(decimalIndex + 1)
      expect(input.selectionEnd).toBe(decimalIndex + 1)
    })

    it("moves cursor to decimal part when pressing '.' at position 0", async () => {
      const screen = render(
        <NumberInput value={99.99} allowDecimals maxDecimals={2} />
      )

      const input = screen
        .getByTestId('number-input')
        .element() as HTMLInputElement

      expect(input).toHaveValue('99.99')

      // Place cursor at position 0
      await userEvent.click(input)
      input.setSelectionRange(0, 0)
      await userEvent.keyboard('.')

      // Value should remain the same
      expect(input).toHaveValue('99.99')

      // Cursor should jump to right after the decimal point
      const decimalIndex = input.value.indexOf('.')
      expect(input.selectionStart).toBe(decimalIndex + 1)
      expect(input.selectionEnd).toBe(decimalIndex + 1)
    })

    it('moves cursor with formatted number containing commas', async () => {
      const screen = render(<NumberInput value={1234.56} allowDecimals />)

      const input = screen
        .getByTestId('number-input')
        .element() as HTMLInputElement

      expect(input).toHaveValue('1,234.56')

      // Place cursor before the comma
      await userEvent.click(input)
      input.setSelectionRange(1, 1) // After "1" in "1,234.56"
      await userEvent.keyboard('.')

      // Value should remain the same
      expect(input).toHaveValue('1,234.56')

      // Cursor should jump to right after the decimal point
      const decimalIndex = input.value.indexOf('.')
      expect(input.selectionStart).toBe(decimalIndex + 1)
      expect(input.selectionEnd).toBe(decimalIndex + 1)
    })

    it('allows navigation keys', async () => {
      const screen = render(<NumberInput value={12345.67} allowDecimals />)

      const input = screen
        .getByTestId('number-input')
        .element() as HTMLInputElement

      const allowedKeys = [
        'ArrowLeft',
        'ArrowRight',
        'Home',
        'End',
        'Tab',
        'Escape',
        'Enter',
        'Backspace'
      ]

      allowedKeys.forEach(async (key) => {
        await userEvent.click(input)
        input.setSelectionRange(0, 0)
        await userEvent.keyboard(`{${key}}`)
        expect(input).toHaveValue('12,345.67')
      })
    })
  })

  describe('Empty Field Handling', () => {
    it('converts empty field to 0.00', async () => {
      const onValueChange = vi.fn()
      const screen = render(
        <NumberInput
          value={123.45}
          onValueChange={onValueChange}
          allowDecimals
        />
      )

      const input = screen
        .getByTestId('number-input')
        .element() as HTMLInputElement
      expect(input).toHaveValue('123.45')

      // Clear the field
      await userEvent.fill(input, '')

      expect(input).toHaveValue('0.00')
      expect(onValueChange).toHaveBeenCalledWith(0)
    })

    it('converts whitespace-only field to 0.00', async () => {
      const onValueChange = vi.fn()
      const screen = render(
        <NumberInput value={0} onValueChange={onValueChange} allowDecimals />
      )

      const input = screen
        .getByTestId('number-input')
        .element() as HTMLInputElement

      // Set field to only spaces
      await userEvent.fill(input, '   ')

      expect(input).toHaveValue('0.00')
      expect(onValueChange).toHaveBeenCalledWith(0)
    })

    it('handles copy/paste of empty content', async () => {
      const onValueChange1 = vi.fn()
      const onValueChange2 = vi.fn()
      const screen = render(
        <>
          <NumberInput
            data-testid="number-input-decimal"
            value={500.75}
            onValueChange={onValueChange1}
            allowDecimals
          />
          <NumberInput
            data-testid="number-input-no-decimal"
            value={500}
            onValueChange={onValueChange2}
          />
        </>
      )

      const decimalInput = screen
        .getByTestId('number-input-decimal')
        .element() as HTMLInputElement
      expect(decimalInput).toHaveValue('500.75')
      const noDecimalInput = screen
        .getByTestId('number-input-no-decimal')
        .element() as HTMLInputElement
      expect(noDecimalInput).toHaveValue('500')

      // Simulate paste of empty content
      fireEvent.change(decimalInput, { target: { value: '' } })
      fireEvent.change(noDecimalInput, { target: { value: '' } })

      expect(decimalInput).toHaveValue('0.00')
      expect(onValueChange1).toHaveBeenCalledWith(0)
      expect(noDecimalInput).toHaveValue('0')
      expect(onValueChange2).toHaveBeenCalledWith(0)
    })
  })

  describe('Value Change Handler', () => {
    it('calls onValueChange when value changes', async () => {
      const onValueChange = vi.fn()
      const screen = render(
        <NumberInput
          value={0}
          onValueChange={onValueChange}
          allowDecimals={true}
        />
      )

      const input = screen
        .getByTestId('number-input')
        .element() as HTMLInputElement

      // Simulate typing a complete number
      await userEvent.click(input)
      fireEvent.change(input, { target: { value: '123.45' } })

      expect(input).toHaveValue('123.45')
      expect(onValueChange).toHaveBeenCalledWith(123.45)
    })

    it('calls onValueChange with 0 for empty field', async () => {
      const onValueChange = vi.fn()
      const screen = render(
        <NumberInput
          value={123.45}
          onValueChange={onValueChange}
          allowDecimals
        />
      )

      const input = screen
        .getByTestId('number-input')
        .element() as HTMLInputElement

      // Clear the field
      await userEvent.fill(input, '')

      expect(input).toHaveValue('0.00')
      expect(onValueChange).toHaveBeenCalledWith(0)
    })
  })

  describe('Negative Numbers Support', () => {
    it('prevents negative sign when allowNegative is false', async () => {
      const screen = render(
        <>
          <NumberInput
            data-testid="number-input-decimal"
            value={10}
            allowNegative={false}
            allowDecimals
          />
          <NumberInput
            data-testid="number-input-no-decimal"
            value={50}
            allowNegative={false}
          />
        </>
      )

      const decimalInput = screen
        .getByTestId('number-input-decimal')
        .element() as HTMLInputElement
      const noDecimalInput = screen
        .getByTestId('number-input-no-decimal')
        .element() as HTMLInputElement

      expect(decimalInput).toHaveValue('10.00')
      expect(noDecimalInput).toHaveValue('50')

      // Should prevent minus sign
      await userEvent.type(decimalInput, '-')
      expect(decimalInput).toHaveValue('10.00')
      await userEvent.type(noDecimalInput, '-')
      expect(noDecimalInput).toHaveValue('50')
    })

    it('allows negative sign when allowNegative is true and value is not zero', async () => {
      const screen = render(
        <>
          <NumberInput
            data-testid="number-input-decimal"
            value={100}
            allowNegative={true}
            allowDecimals
          />
          <NumberInput
            data-testid="number-input-no-decimal"
            value={100}
            allowNegative={true}
          />
        </>
      )

      const decimalInput = screen
        .getByTestId('number-input-decimal')
        .element() as HTMLInputElement
      const noDecimalInput = screen
        .getByTestId('number-input-no-decimal')
        .element() as HTMLInputElement

      expect(decimalInput).toHaveValue('100.00')
      expect(noDecimalInput).toHaveValue('100')

      // Should allow minus sign at position 0
      await userEvent.click(decimalInput)
      decimalInput.setSelectionRange(0, 0)
      await userEvent.keyboard('-')

      expect(decimalInput).toHaveValue('-100.00')

      // No decimal input
      await userEvent.click(noDecimalInput)
      noDecimalInput.setSelectionRange(0, 0)
      await userEvent.keyboard('-')

      expect(noDecimalInput).toHaveValue('-100')
    })

    it('prevents negative sign when value is 0', async () => {
      const onValueChange1 = vi.fn()
      const onValueChange2 = vi.fn()
      const screen = render(
        <>
          <NumberInput
            data-testid="number-input-decimal"
            value={0}
            allowNegative={true}
            onValueChange={onValueChange1}
            allowDecimals
          />
          <NumberInput
            data-testid="number-input-no-decimal"
            value={0}
            allowNegative={true}
            onValueChange={onValueChange2}
          />
        </>
      )

      const decimalInput = screen
        .getByTestId('number-input-decimal')
        .element() as HTMLInputElement
      const noDecimalInput = screen
        .getByTestId('number-input-no-decimal')
        .element() as HTMLInputElement

      expect(decimalInput).toHaveValue('0.00')
      expect(noDecimalInput).toHaveValue('0')

      // Try to add minus sign at position 0
      await userEvent.click(decimalInput)
      decimalInput.setSelectionRange(0, 0)
      await userEvent.keyboard('-')

      // Should remain 0.00 (cannot make 0 negative)
      expect(decimalInput).toHaveValue('0.00')

      // No decimal input
      await userEvent.click(noDecimalInput)
      noDecimalInput.setSelectionRange(0, 0)

      await userEvent.keyboard('-')
      expect(noDecimalInput).toHaveValue('0')
    })

    it('removes negative sign when value becomes 0 through deletion', async () => {
      const onValueChange1 = vi.fn()
      const onValueChange2 = vi.fn()
      const screen = render(
        <>
          <NumberInput
            data-testid="number-input-decimal"
            value={-5}
            allowNegative={true}
            onValueChange={onValueChange1}
            allowDecimals
          />
          <NumberInput
            data-testid="number-input-no-decimal"
            value={-5}
            allowNegative={true}
            onValueChange={onValueChange2}
          />
        </>
      )

      const decimalInput = screen
        .getByTestId('number-input-decimal')
        .element() as HTMLInputElement
      const noDecimalInput = screen
        .getByTestId('number-input-no-decimal')
        .element() as HTMLInputElement

      expect(decimalInput).toHaveValue('-5.00')
      expect(noDecimalInput).toHaveValue('-5')

      // Delete the 5 to make it 0
      await userEvent.click(decimalInput)
      decimalInput.setSelectionRange(2, 2) // Position after "-5"
      await userEvent.keyboard('{Backspace}')

      // Should become "0.00" without negative sign
      expect(decimalInput).toHaveValue('0.00')
      expect(onValueChange1).toHaveBeenLastCalledWith(0)

      // No decimal input
      await userEvent.click(noDecimalInput)
      noDecimalInput.setSelectionRange(2, 2) // Position after "-5"

      await userEvent.keyboard('{Backspace}')
      expect(noDecimalInput).toHaveValue('0')
      expect(onValueChange2).toHaveBeenLastCalledWith(0)
    })

    it('only allows negative sign when cursor is at position 0', async () => {
      const screen = render(
        <>
          <NumberInput
            data-testid="number-input-decimal"
            value={123.45}
            allowNegative={true}
            allowDecimals
          />
          <NumberInput
            data-testid="number-input-no-decimal"
            value={123}
            allowNegative={true}
          />
        </>
      )

      const decimalInput = screen
        .getByTestId('number-input-decimal')
        .element() as HTMLInputElement
      const noDecimalInput = screen
        .getByTestId('number-input-no-decimal')
        .element() as HTMLInputElement

      expect(decimalInput).toHaveValue('123.45')
      expect(noDecimalInput).toHaveValue('123')

      // Try to add minus sign at position 3 (should not work)
      await userEvent.click(decimalInput)
      decimalInput.setSelectionRange(3, 3)
      await userEvent.keyboard('-')

      // Value should remain unchanged
      expect(decimalInput).toHaveValue('123.45')

      // Now try at position 0 (should work)
      decimalInput.setSelectionRange(0, 0)
      await userEvent.keyboard('-')

      // Value should now be negative
      expect(decimalInput).toHaveValue('-123.45')

      // No decimal input
      // try to add minus sign at position 2
      await userEvent.click(noDecimalInput)
      noDecimalInput.setSelectionRange(2, 2)
      await userEvent.keyboard('-')
      expect(noDecimalInput).toHaveValue('123')

      // try to add minus sign at position 0
      await userEvent.click(noDecimalInput)
      noDecimalInput.setSelectionRange(0, 0)
      await userEvent.keyboard('-')
      expect(noDecimalInput).toHaveValue('-123')
    })

    it('does not add negative sign if one already exists', async () => {
      const screen = render(
        <>
          <NumberInput
            data-testid="number-input-decimal"
            value={-123.45}
            allowNegative={true}
            allowDecimals
          />
          <NumberInput
            data-testid="number-input-no-decimal"
            value={-123}
            allowNegative={true}
          />
        </>
      )

      const decimalInput = screen
        .getByTestId('number-input-decimal')
        .element() as HTMLInputElement
      const noDecimalInput = screen
        .getByTestId('number-input-no-decimal')
        .element() as HTMLInputElement

      expect(decimalInput).toHaveValue('-123.45')
      expect(noDecimalInput).toHaveValue('-123')

      // Try to add another minus sign at position 0
      await userEvent.click(decimalInput)
      decimalInput.setSelectionRange(0, 0)
      await userEvent.keyboard('-')

      // Value should remain the same (no duplicate minus sign)
      expect(decimalInput).toHaveValue('-123.45')

      // No decimal input
      await userEvent.click(noDecimalInput)
      noDecimalInput.setSelectionRange(0, 0)
      await userEvent.keyboard('-')
      expect(noDecimalInput).toHaveValue('-123')
    })

    it('positions cursor after negative sign when added', async () => {
      const screen = render(
        <>
          <NumberInput
            data-testid="number-input-decimal"
            value={100}
            allowNegative={true}
            allowDecimals
          />
          <NumberInput
            data-testid="number-input-no-decimal"
            value={100}
            allowNegative={true}
          />
        </>
      )

      const decimalInput = screen
        .getByTestId('number-input-decimal')
        .element() as HTMLInputElement
      const noDecimalInput = screen
        .getByTestId('number-input-no-decimal')
        .element() as HTMLInputElement

      expect(decimalInput).toHaveValue('100.00')
      expect(noDecimalInput).toHaveValue('100')

      // Add minus sign at position 0
      await userEvent.click(decimalInput)
      decimalInput.setSelectionRange(0, 0)
      await userEvent.keyboard('-')

      // Value should be negative
      expect(decimalInput).toHaveValue('-100.00')

      // Cursor should be at position 1 (after the minus sign)
      expect(decimalInput.selectionStart).toBe(1)
      expect(decimalInput.selectionEnd).toBe(1)

      // No decimal input
      await userEvent.click(noDecimalInput)
      noDecimalInput.setSelectionRange(0, 0)
      await userEvent.keyboard('-')

      // Value should be negative
      expect(noDecimalInput).toHaveValue('-100')

      expect(noDecimalInput.selectionStart).toBe(1)
      expect(noDecimalInput.selectionEnd).toBe(1)
    })
  })

  describe('Decimal Handling', () => {
    it('ignores typing 0 after the last decimal place', async () => {
      const onValueChange = vi.fn()
      const screen = render(
        <NumberInput value={0} onValueChange={onValueChange} allowDecimals />
      )

      const input = screen
        .getByTestId('number-input')
        .element() as HTMLInputElement

      expect(input).toHaveValue('0.00')

      // Case 1: Type 0 at the end when value is "0.00"
      await userEvent.click(input)
      input.setSelectionRange(4, 4) // Position after "0.00"
      await userEvent.keyboard('0')

      expect(input).toHaveValue('0.00')
      expect(input.selectionStart).toBe(4) // Cursor stays in same position

      await userEvent.fill(input, '0.001')
      await userEvent.keyboard('{End}0')

      expect(input).toHaveValue('0.001')
      expect(input.selectionStart).toBe(5) // Cursor stays in same position

      // Case 2: Type 0 before the decimal when decimal part is 0
      onValueChange.mockClear()
      await userEvent.clear(input)
      input.setSelectionRange(1, 1) // Position after first "0"
      await userEvent.keyboard('0')

      expect(input).toHaveValue('0.00')
      expect(input.selectionStart).toBe(0) // Cursor should be at the beginning

      // Case 3: Type 0 at the beginning
      onValueChange.mockClear()
      input.setSelectionRange(0, 0) // Position at beginning
      await userEvent.keyboard('0')

      // Based on the "replace leading 0" logic, this should stay as 0.00
      expect(input).toHaveValue('0.00')
      expect(input.selectionStart).toBe(0) // Cursor should stay at the beginning
    })

    it('allow typing 0 at the end of the number when allowDecimals is false', async () => {
      const onValueChange = vi.fn()
      const screen = render(
        <NumberInput
          value={123}
          onValueChange={onValueChange}
          allowDecimals={false}
        />
      )

      const input = screen
        .getByTestId('number-input')
        .element() as HTMLInputElement

      expect(input).toHaveValue('123')

      // Type 0 at the end of the number
      await userEvent.click(input)
      input.setSelectionRange(3, 3)
      await userEvent.keyboard('0')

      expect(input).toHaveValue('1,230')
      expect(onValueChange).toHaveBeenCalledWith(1230)
    })

    it('allows typing 0 in valid decimal positions', async () => {
      const onValueChange = vi.fn()
      const screen = render(
        <NumberInput value={1.2} onValueChange={onValueChange} allowDecimals />
      )

      const input = screen
        .getByTestId('number-input')
        .element() as HTMLInputElement

      expect(input).toHaveValue('1.20')

      // Type 0 after the decimal point (1.|20) -> should allow
      await userEvent.click(input)
      const decimalIndex = input.value.indexOf('.')
      input.setSelectionRange(decimalIndex + 1, decimalIndex + 1)
      await userEvent.keyboard('0')

      // This should insert a 0, making it "1.02"
      expect(input).toHaveValue('1.02')
      expect(onValueChange).toHaveBeenCalledWith(1.02)
    })

    it('handles typing 0 in middle of number', async () => {
      const onValueChange = vi.fn()
      const screen = render(
        <NumberInput value={123} onValueChange={onValueChange} allowDecimals />
      )

      const input = screen
        .getByTestId('number-input')
        .element() as HTMLInputElement

      expect(input).toHaveValue('123.00')

      // Type 0 in middle (12|3.00) -> should insert
      await userEvent.click(input)
      input.setSelectionRange(2, 2)
      await userEvent.keyboard('0')

      expect(input).toHaveValue('1,203.00')
      expect(onValueChange).toHaveBeenCalledWith(1203)
    })
  })

  describe('Edge Cases', () => {
    it('handles rapid typing', async () => {
      const onValueChange = vi.fn()
      const screen = render(
        <NumberInput
          value={0}
          onValueChange={onValueChange}
          allowDecimals={true}
        />
      )

      const input = screen
        .getByTestId('number-input')
        .element() as HTMLInputElement

      // Type quickly - simulate real user typing each digit
      await userEvent.click(input)
      input.setSelectionRange(0, 0)
      await userEvent.keyboard('1234567890')

      // Should format with commas
      expect(input).toHaveValue('1,234,567,890.00')
      expect(onValueChange).toHaveBeenLastCalledWith(1234567890)

      // Verify formatting was applied during typing
      expect(input.value).toMatch(/^\d{1,3}(,\d{3})*\.\d{2}$/)
    })

    it('handles invalid paste content', async () => {
      const onValueChange = vi.fn()
      const screen = render(
        <NumberInput
          value={0}
          onValueChange={onValueChange}
          allowDecimals={true}
        />
      )

      const input = screen
        .getByTestId('number-input')
        .element() as HTMLInputElement

      // Simulate pasting invalid content (starts with letters)
      await userEvent.click(input)
      input.focus()

      // Manually trigger change event with invalid content
      fireEvent.change(input, { target: { value: 'abc123.45def' } })

      // Should extract only the numeric part (parseFloat stops at first non-numeric)
      expect(input).toHaveValue('0.00')
      expect(onValueChange).toHaveBeenCalledWith(0)

      // Now test with valid number followed by letters
      onValueChange.mockClear()
      fireEvent.change(input, { target: { value: '123.45asd' } })

      expect(input).toHaveValue('123.45')
      expect(onValueChange).toHaveBeenCalledWith(123.45)
    })

    it('handles multiple decimal points in pasted content', async () => {
      const onValueChange = vi.fn()
      const screen = render(
        <NumberInput
          value={0}
          onValueChange={onValueChange}
          allowDecimals={true}
        />
      )

      const input = screen
        .getByTestId('number-input')
        .element() as HTMLInputElement

      // Simulate pasting content with multiple decimals
      await userEvent.click(input)
      input.focus()

      // parseFloat stops at the second decimal point
      fireEvent.change(input, { target: { value: '123.45.67' } })

      // parseFloat("123.45.67") returns 123.45 (stops at invalid character)
      expect(input).toHaveValue('123.45')
      expect(onValueChange).toHaveBeenCalledWith(123.45)
    })

    it('handles focus and blur events', async () => {
      const screen = render(<NumberInput value={123} allowDecimals={true} />)

      const input = screen
        .getByTestId('number-input')
        .element() as HTMLInputElement

      expect(input).toHaveValue('123.00')

      // Test focus
      await userEvent.click(input)
      expect(input).toHaveValue('123.00')

      // Test blur
      input.blur()
      expect(input).toHaveValue('123.00')
    })

    it('maintains correct formatting under stress', async () => {
      const onValueChange = vi.fn()
      const screen = render(
        <NumberInput
          value={0}
          onValueChange={onValueChange}
          allowDecimals={true}
        />
      )

      const input = screen
        .getByTestId('number-input')
        .element() as HTMLInputElement

      // Type a large number
      await userEvent.click(input)
      input.setSelectionRange(0, 0)
      await userEvent.keyboard('123456')
      expect(input).toHaveValue('123,456.00')

      // Position cursor in middle and delete
      await userEvent.click(input)
      input.setSelectionRange(3, 3)
      await userEvent.keyboard('{Backspace}')

      // Continue typing
      await userEvent.keyboard('789')

      // Should maintain proper formatting throughout
      expect(input).toHaveValue('12,789,456.00')
      expect(input.value).toMatch(/^\d{1,3}(,\d{3})*\.\d{2}$/)
    })

    it('handles undefined value prop', async () => {
      const onValueChange1 = vi.fn()
      const onValueChange2 = vi.fn()
      const screen = render(
        <>
          <NumberInput
            data-testid="number-input-decimal"
            value={undefined}
            onValueChange={onValueChange1}
            allowDecimals
          />
          <NumberInput
            data-testid="number-input-no-decimal"
            value={undefined}
            onValueChange={onValueChange2}
          />
        </>
      )

      const decimalInput = screen
        .getByTestId('number-input-decimal')
        .element() as HTMLInputElement
      const noDecimalInput = screen
        .getByTestId('number-input-no-decimal')
        .element() as HTMLInputElement

      expect(decimalInput).toHaveValue('0.00')
      expect(noDecimalInput).toHaveValue('0')
    })

    it('handles value prop changes', async () => {
      const onValueChange = vi.fn()
      const screen = render(
        <NumberInput
          value={100}
          onValueChange={onValueChange}
          allowDecimals={true}
        />
      )

      const input = screen
        .getByTestId('number-input')
        .element() as HTMLInputElement

      expect(input).toHaveValue('100.00')

      // Change value prop
      screen.rerender(
        <NumberInput
          value={200}
          onValueChange={onValueChange}
          allowDecimals={true}
        />
      )

      // Internal state should sync with new prop value
      expect(input).toHaveValue('200.00')
    })

    it('handles large numbers with maxDecimals without precision loss (bug regression)', async () => {
      const onValueChange = vi.fn()

      // Test with maxDecimals=6 and large integer (should show only 2 decimals for integers)
      const screen = render(
        <>
          <NumberInput
            data-testid="number-input-1"
            value={999999999999}
            allowDecimals={true}
            maxDecimals={6}
            onValueChange={onValueChange}
          />
          <NumberInput
            data-testid="number-input-3"
            value={999999999}
            allowDecimals={true}
            maxDecimals={10}
            onValueChange={onValueChange}
          />
        </>
      )
      const input1 = screen
        .getByTestId('number-input-1')
        .element() as HTMLInputElement

      // Integer should show max 2 decimals, not 6
      expect(input1).toHaveValue('999,999,999,999.00')

      // Test with maxDecimals=10 and integer (should show max 2 decimals)
      const input3 = screen
        .getByTestId('number-input-3')
        .element() as HTMLInputElement

      // Integer should show max 2 decimals, not 10
      expect(input3).toHaveValue('999,999,999.00')
    })

    it('maintains precision with maxDecimals during typing', async () => {
      const onValueChange = vi.fn()
      const screen = render(
        <NumberInput
          value={0}
          allowDecimals={true}
          maxDecimals={8}
          onValueChange={onValueChange}
        />
      )

      const input = screen
        .getByTestId('number-input')
        .element() as HTMLInputElement

      // Type an integer (should show max 2 decimals, not 8)
      await userEvent.click(input)
      input.setSelectionRange(0, 0)
      await userEvent.keyboard('123456789')

      await waitFor(() => expect(input).toHaveValue('123,456,789.00'))
      expect(onValueChange).toHaveBeenLastCalledWith(123456789)
    })

    it('handles decimal rounding correctly with high maxDecimals values', async () => {
      const onValueChange = vi.fn()

      // Test rounding with maxDecimals=6 (has decimals, so show them)
      const screen = render(
        <NumberInput
          value={123.4567895}
          allowDecimals={true}
          maxDecimals={6}
          onValueChange={onValueChange}
        />
      )

      const input = screen
        .getByTestId('number-input')
        .element() as HTMLInputElement

      // Should round correctly to 6 decimals (rounds up), showing significant decimals
      expect(input).toHaveValue('123.45679')
      expect(onValueChange).not.toHaveBeenCalled() // Only called on user interaction
    })

    it('prevents floating point precision errors when editing decimals with high maxDecimals', async () => {
      const onValueChange = vi.fn()
      const screen = render(
        <NumberInput
          value={999999999.0}
          allowDecimals={true}
          maxDecimals={8}
          onValueChange={onValueChange}
        />
      )

      const input = screen
        .getByTestId('number-input')
        .element() as HTMLInputElement

      // Integer should show max 2 decimals
      expect(input).toHaveValue('999,999,999.00')

      // Delete one decimal and type new one
      await userEvent.click(input)
      input.setSelectionRange(input.value.length, input.value.length)

      // Backspace once
      await userEvent.keyboard('{Backspace}')

      // Type new decimal
      await userEvent.keyboard('1')

      // Now has decimals, should show them up to maxDecimals
      expect(input).toHaveValue('999,999,999.01')
      expect(onValueChange).toHaveBeenLastCalledWith(999999999.01)
    })
  })

  describe('Placeholder', () => {
    it('uses default placeholder', async () => {
      const screen = render(<NumberInput value={0} allowDecimals={true} />)

      const input = screen
        .getByTestId('number-input')
        .element() as HTMLInputElement

      expect(input.placeholder).toBe('0.00')
    })

    it('uses custom placeholder', async () => {
      const screen = render(
        <NumberInput value={0} placeholder="Enter amount" />
      )

      const input = screen
        .getByTestId('number-input')
        .element() as HTMLInputElement

      expect(input.placeholder).toBe('Enter amount')
    })
  })

  describe('Decimal Control', () => {
    it('prevents decimal point when allowDecimals is false', async () => {
      const screen = render(<NumberInput value={0} allowDecimals={false} />)

      const input = screen
        .getByTestId('number-input')
        .element() as HTMLInputElement

      expect(input).toHaveValue('0')

      // Try to type decimal point
      await userEvent.click(input)
      input.setSelectionRange(1, 1)
      await userEvent.keyboard('.')

      // Should remain without decimal
      expect(input).toHaveValue('0')
    })

    it('formats numbers without decimals when allowDecimals is false', async () => {
      const onValueChange = vi.fn()
      const screen = render(
        <NumberInput
          value={1234}
          allowDecimals={false}
          onValueChange={onValueChange}
        />
      )

      const input = screen
        .getByTestId('number-input')
        .element() as HTMLInputElement

      // Should display as integer with commas, no decimals
      expect(input).toHaveValue('1,234')
      expect(input.value).not.toContain('.')
    })

    it.skipIf(isSafari())(
      'allows typing integers when allowDecimals is false',
      async () => {
        const onValueChange = vi.fn()
        const screen = render(
          <NumberInput
            value={0}
            allowDecimals={false}
            onValueChange={onValueChange}
          />
        )

        const input = screen
          .getByTestId('number-input')
          .element() as HTMLInputElement

        expect(input).toHaveValue('0')

        // Focus input (select all text)
        await userEvent.click(input)

        // Type replacing before content
        await userEvent.keyboard('12345')

        expect(input).toHaveValue('12,345')
        expect(onValueChange).toHaveBeenLastCalledWith(12345)
      }
    )

    it('handles pasted decimal values when allowDecimals is false', async () => {
      const onValueChange = vi.fn()
      const screen = render(
        <NumberInput
          value={0}
          allowDecimals={false}
          onValueChange={onValueChange}
        />
      )

      const input = screen
        .getByTestId('number-input')
        .element() as HTMLInputElement

      // Paste a number with decimals
      fireEvent.change(input, { target: { value: '123.45' } })

      // Should truncate decimals
      expect(input).toHaveValue('123')
      expect(onValueChange).toHaveBeenCalledWith(123)
    })

    it('disallows decimals by default (allowDecimals defaults to false)', async () => {
      const onValueChange = vi.fn()
      const screen = render(
        <NumberInput value={0} onValueChange={onValueChange} />
      )

      const input = screen
        .getByTestId('number-input')
        .element() as HTMLInputElement

      expect(input).toHaveValue('0')

      // Try to type decimal point
      await userEvent.click(input)
      input.setSelectionRange(1, 1)
      await userEvent.keyboard('.')

      // Should remain without decimal
      expect(input).toHaveValue('0')

      // Type integer number
      await userEvent.keyboard('123')

      expect(input).toHaveValue('123')
      expect(onValueChange).toHaveBeenLastCalledWith(123)
    })

    it('allows decimals when allowDecimals is explicitly true', async () => {
      const onValueChange = vi.fn()
      const screen = render(
        <NumberInput
          value={0}
          allowDecimals={true}
          onValueChange={onValueChange}
        />
      )

      const input = screen
        .getByTestId('number-input')
        .element() as HTMLInputElement

      expect(input).toHaveValue('0.00')

      // Type decimal number
      fireEvent.change(input, { target: { value: '99.99' } })

      expect(input).toHaveValue('99.99')
      expect(onValueChange).toHaveBeenCalledWith(99.99)
    })

    it('updates placeholder when allowDecimals changes', async () => {
      const screen = render(
        <NumberInput
          value={0}
          allowDecimals={false}
          placeholder="Enter whole number"
        />
      )

      const input = screen
        .getByTestId('number-input')
        .element() as HTMLInputElement

      expect(input.placeholder).toBe('Enter whole number')
    })

    it('handles negative integers when allowDecimals is false', async () => {
      const onValueChange = vi.fn()
      const screen = render(
        <NumberInput
          value={100}
          allowDecimals={false}
          allowNegative={true}
          onValueChange={onValueChange}
        />
      )

      const input = screen
        .getByTestId('number-input')
        .element() as HTMLInputElement

      expect(input).toHaveValue('100')

      // Add negative sign
      await userEvent.click(input)
      input.setSelectionRange(0, 0)
      await userEvent.keyboard('-')

      expect(input).toHaveValue('-100')

      // Type more digits
      await userEvent.keyboard('23')

      expect(input).toHaveValue('-23,100')
      expect(onValueChange).toHaveBeenLastCalledWith(-23100)
    })

    it('removes negative sign when integer becomes 0', async () => {
      const onValueChange = vi.fn()
      const screen = render(
        <NumberInput
          value={-7}
          allowDecimals={false}
          allowNegative={true}
          onValueChange={onValueChange}
        />
      )

      const input = screen
        .getByTestId('number-input')
        .element() as HTMLInputElement

      expect(input).toHaveValue('-7')

      // Delete the 7
      await userEvent.click(input)
      input.setSelectionRange(2, 2) // After "-7"
      await userEvent.keyboard('{Backspace}')

      // Should become "0" without negative sign
      expect(input).toHaveValue('0')
      expect(onValueChange).toHaveBeenLastCalledWith(0)
    })

    it.skipIf(isSafari())(
      'auto-selects all content on focus when allowDecimals is false',
      async () => {
        const screen = render(
          <NumberInput value={12345} allowDecimals={false} />
        )

        const input = screen
          .getByTestId('number-input')
          .element() as HTMLInputElement

        expect(input).toHaveValue('12,345')

        // Focus on the input
        await userEvent.click(input)

        // All content should be selected
        expect(input.selectionStart).toBe(0)
        expect(input.selectionEnd).toBe(input.value.length)
      }
    )

    it('does not auto-select on focus when allowDecimals is true', async () => {
      const screen = render(
        <NumberInput value={12345.67} allowDecimals={true} />
      )

      const input = screen
        .getByTestId('number-input')
        .element() as HTMLInputElement

      expect(input).toHaveValue('12,345.67')

      // Focus on the input
      await userEvent.click(input)

      // Should not auto-select (cursor at click position)
      // In this case, clicking typically doesn't select all
      expect(
        input.selectionStart === 0 && input.selectionEnd === input.value.length
      ).toBe(false)
    })

    it.skipIf(isSafari())(
      'allows typing to replace selected content when allowDecimals is false',
      async () => {
        const onValueChange = vi.fn()
        const screen = render(
          <NumberInput
            value={999}
            allowDecimals={false}
            onValueChange={onValueChange}
          />
        )

        const input = screen
          .getByTestId('number-input')
          .element() as HTMLInputElement

        expect(input).toHaveValue('999')

        // Focus (auto-selects)
        await userEvent.click(input)
        expect(input.selectionStart).toBe(0)
        expect(input.selectionEnd).toBe(input.value.length)

        // Type to replace all
        await userEvent.keyboard('42')

        expect(input).toHaveValue('42')
        expect(onValueChange).toHaveBeenLastCalledWith(42)
      }
    )
  })

  describe('Additional Props', () => {
    it('passes through className', async () => {
      const screen = render(<NumberInput value={0} className="custom-class" />)

      const input = screen
        .getByTestId('number-input')
        .element() as HTMLInputElement
      expect(input.className).toContain('custom-class')
    })

    it('passes through disabled prop', async () => {
      const screen = render(<NumberInput value={0} disabled />)

      const input = screen
        .getByTestId('number-input')
        .element() as HTMLInputElement
      expect(input.disabled).toBe(true)
    })

    it('passes through data attributes', async () => {
      const screen = render(
        <NumberInput value={0} data-testid="custom-input" />
      )

      const input = screen
        .getByTestId('custom-input')
        .element() as HTMLInputElement
      expect(input).toBeTruthy()
    })
  })

  describe('Max Decimals', () => {
    it('formats numbers with maxDecimals=0 (no decimals)', async () => {
      const onValueChange = vi.fn()
      const screen = render(
        <NumberInput
          value={123.456}
          allowDecimals={true}
          maxDecimals={0}
          onValueChange={onValueChange}
        />
      )

      const input = screen
        .getByTestId('number-input')
        .element() as HTMLInputElement

      // Should round to 0 decimals
      expect(input).toHaveValue('123')
    })

    it('formats numbers with maxDecimals=1', async () => {
      const onValueChange = vi.fn()
      const screen = render(
        <NumberInput
          value={123.456}
          allowDecimals={true}
          maxDecimals={1}
          onValueChange={onValueChange}
        />
      )

      const input = screen
        .getByTestId('number-input')
        .element() as HTMLInputElement

      // Should round to 1 decimal
      expect(input).toHaveValue('123.5')
    })

    it('formats numbers with maxDecimals=3', async () => {
      const onValueChange = vi.fn()
      const screen = render(
        <NumberInput
          value={123.456789}
          allowDecimals={true}
          maxDecimals={3}
          onValueChange={onValueChange}
        />
      )

      const input = screen
        .getByTestId('number-input')
        .element() as HTMLInputElement

      // Should round to 3 decimals
      expect(input).toHaveValue('123.457')
    })

    it('formats numbers with maxDecimals=4', async () => {
      const onValueChange = vi.fn()
      const screen = render(
        <NumberInput
          value={0}
          allowDecimals={true}
          maxDecimals={4}
          onValueChange={onValueChange}
        />
      )

      const input = screen
        .getByTestId('number-input')
        .element() as HTMLInputElement

      // Should show 4 decimal places
      expect(input).toHaveValue('0.00')
    })

    it('Max decimal placeholder should be 2 decimals', async () => {
      const screen = render(
        <>
          <NumberInput
            data-testid="number-input-1"
            value={0}
            allowDecimals={true}
            maxDecimals={1}
          />
          <NumberInput
            data-testid="number-input-2"
            value={0}
            allowDecimals={true}
            maxDecimals={3}
          />
          <NumberInput
            data-testid="number-input-3"
            value={0}
            allowDecimals={true}
            maxDecimals={5}
          />
        </>
      )
      const input1 = screen
        .getByTestId('number-input-1')
        .element() as HTMLInputElement
      expect(input1.placeholder).toBe('0.0')

      const input2 = screen
        .getByTestId('number-input-2')
        .element() as HTMLInputElement
      expect(input2.placeholder).toBe('0.00')

      const input3 = screen
        .getByTestId('number-input-3')
        .element() as HTMLInputElement
      expect(input3.placeholder).toBe('0.00')
    })

    it('prevents typing more decimals than maxDecimals allows', async () => {
      const onValueChange = vi.fn()
      const screen = render(
        <NumberInput
          value={1.23}
          allowDecimals={true}
          maxDecimals={2}
          onValueChange={onValueChange}
        />
      )

      const input = screen
        .getByTestId('number-input')
        .element() as HTMLInputElement

      expect(input).toHaveValue('1.23')

      // Try to type another decimal digit at the end
      await userEvent.click(input)
      input.setSelectionRange(4, 4) // After "1.23"
      await userEvent.keyboard('4')

      // Should not allow the extra decimal
      expect(input).toHaveValue('1.23')
      expect(onValueChange).not.toHaveBeenCalledWith(1.234)
    })

    it('allows replacing digits when maxDecimals is reached', async () => {
      const onValueChange = vi.fn()
      const screen = render(
        <NumberInput
          value={1.23}
          allowDecimals={true}
          maxDecimals={2}
          onValueChange={onValueChange}
        />
      )

      const input = screen
        .getByTestId('number-input')
        .element() as HTMLInputElement

      expect(input).toHaveValue('1.23')

      // Select the last decimal digit and replace it
      await userEvent.click(input)
      input.setSelectionRange(3, 4) // Select "3" in "1.23"
      await userEvent.keyboard('5')

      // Should allow replacing
      expect(input).toHaveValue('1.25')
      expect(onValueChange).toHaveBeenLastCalledWith(1.25)
    })

    it('truncates pasted content to maxDecimals', async () => {
      const onValueChange = vi.fn()
      const screen = render(
        <NumberInput
          value={0}
          allowDecimals={true}
          maxDecimals={2}
          onValueChange={onValueChange}
        />
      )

      const input = screen
        .getByTestId('number-input')
        .element() as HTMLInputElement

      // Paste a number with more decimals than allowed
      fireEvent.change(input, { target: { value: '123.456789' } })

      // Should truncate to 2 decimals (rounds)
      expect(input).toHaveValue('123.46')
      expect(onValueChange).toHaveBeenCalledWith(123.46)
    })

    it('allows typing integers when maxDecimals is set', async () => {
      const onValueChange = vi.fn()
      const screen = render(
        <NumberInput
          value={0}
          allowDecimals={true}
          maxDecimals={2}
          onValueChange={onValueChange}
        />
      )

      const input = screen
        .getByTestId('number-input')
        .element() as HTMLInputElement

      expect(input).toHaveValue('0.00')

      // Type integer part
      await userEvent.click(input)
      input.setSelectionRange(0, 0)
      await userEvent.keyboard('123')

      expect(input).toHaveValue('123.00')
      expect(onValueChange).toHaveBeenCalledWith(123)
    })

    it('allows typing decimals up to maxDecimals limit', async () => {
      const onValueChange = vi.fn()
      const screen = render(
        <NumberInput
          value={0}
          allowDecimals={true}
          maxDecimals={3}
          onValueChange={onValueChange}
        />
      )

      const input = screen
        .getByTestId('number-input')
        .element() as HTMLInputElement

      expect(input).toHaveValue('0.00')

      // Type integer part first
      await userEvent.click(input)
      input.setSelectionRange(0, 0)
      await userEvent.keyboard('5')

      expect(input).toHaveValue('5.00')

      // Now type decimals after the decimal point
      const decimalIndex = input.value.indexOf('.')
      input.setSelectionRange(decimalIndex + 1, decimalIndex + 1)
      await userEvent.keyboard('1')

      expect(input).toHaveValue('5.10')

      await userEvent.keyboard('2')

      expect(input).toHaveValue('5.12')

      await userEvent.keyboard('3')

      expect(input).toHaveValue('5.123')
      expect(onValueChange).toHaveBeenLastCalledWith(5.123)

      // Try to type a 4th decimal at the end
      input.setSelectionRange(input.value.length, input.value.length)
      await userEvent.keyboard('4')

      // Should still have only 3 decimals
      expect(input).toHaveValue('5.123')
    })

    it('handles maxDecimals with negative numbers', async () => {
      const onValueChange = vi.fn()
      const screen = render(
        <NumberInput
          value={-123.456}
          allowDecimals={true}
          allowNegative={true}
          maxDecimals={2}
          onValueChange={onValueChange}
        />
      )

      const input = screen
        .getByTestId('number-input')
        .element() as HTMLInputElement

      // Should round to 2 decimals
      expect(input).toHaveValue('-123.46')
    })

    it('handles maxDecimals with large numbers', async () => {
      const onValueChange = vi.fn()
      const screen = render(
        <NumberInput
          value={1234567.89123}
          allowDecimals={true}
          maxDecimals={2}
          onValueChange={onValueChange}
        />
      )

      const input = screen
        .getByTestId('number-input')
        .element() as HTMLInputElement

      // Should format with commas and 2 decimals
      expect(input).toHaveValue('1,234,567.89')
    })

    it('updates format when maxDecimals prop changes', async () => {
      const onValueChange = vi.fn()
      const screen = render(
        <NumberInput
          value={123.456}
          allowDecimals={true}
          maxDecimals={2}
          onValueChange={onValueChange}
        />
      )

      const input = screen
        .getByTestId('number-input')
        .element() as HTMLInputElement

      expect(input).toHaveValue('123.46')

      // Change maxDecimals prop
      screen.rerender(
        <NumberInput
          value={123.456}
          allowDecimals={true}
          maxDecimals={1}
          onValueChange={onValueChange}
        />
      )

      // Should update to 1 decimal
      expect(input).toHaveValue('123.5')
    })

    it('maxDecimals=0 works like allowDecimals=false for display', async () => {
      const onValueChange = vi.fn()
      const screen = render(
        <NumberInput
          value={123.456}
          allowDecimals={true}
          maxDecimals={0}
          onValueChange={onValueChange}
        />
      )

      const input = screen
        .getByTestId('number-input')
        .element() as HTMLInputElement

      // Should display without decimals
      expect(input).toHaveValue('123')
      expect(input.value).not.toContain('.')
    })

    it('handles maxDecimals with value changes', async () => {
      const onValueChange = vi.fn()
      const screen = render(
        <NumberInput
          value={50.123}
          allowDecimals={true}
          maxDecimals={2}
          onValueChange={onValueChange}
        />
      )

      const input = screen
        .getByTestId('number-input')
        .element() as HTMLInputElement

      expect(input).toHaveValue('50.12')

      // Change value prop
      screen.rerender(
        <NumberInput
          value={75.987}
          allowDecimals={true}
          maxDecimals={2}
          onValueChange={onValueChange}
        />
      )

      // Should format new value with maxDecimals
      expect(input).toHaveValue('75.99')
    })

    it('allows editing last decimal digit when maxDecimals is reached', async () => {
      const onValueChange = vi.fn()
      const screen = render(
        <NumberInput
          value={90.567}
          allowDecimals={true}
          maxDecimals={3}
          onValueChange={onValueChange}
        />
      )

      const input = screen
        .getByTestId('number-input')
        .element() as HTMLInputElement

      // Should be rounded to 2 decimals
      expect(input).toHaveValue('90.567')

      // Position cursor at the end
      await userEvent.click(input)
      input.setSelectionRange(input.value.length, input.value.length)

      // Delete the last decimal (7)
      await userEvent.keyboard('{Backspace}')

      expect(input).toHaveValue('90.56')
      expect(onValueChange).toHaveBeenLastCalledWith(90.56)

      // Type 2 to replace
      await userEvent.keyboard('2')

      expect(input).toHaveValue('90.562')
      expect(onValueChange).toHaveBeenLastCalledWith(90.562)

      // Try to add another decimal at the end
      await userEvent.keyboard('9')

      // Should not allow it
      expect(input).toHaveValue('90.562')

      // Cursor should remain at the end
      expect(input.selectionStart).toBe(input.value.length)
      expect(input.selectionEnd).toBe(input.value.length)
    })

    it('allows editing decimal digits when maxDecimals is 2', async () => {
      const onValueChange = vi.fn()
      const screen = render(
        <NumberInput
          value={123.45}
          allowDecimals={true}
          maxDecimals={2}
          onValueChange={onValueChange}
        />
      )

      const input = screen
        .getByTestId('number-input')
        .element() as HTMLInputElement

      // Should be rounded to 2 decimals
      expect(input).toHaveValue('123.45')

      // Position cursor at the end
      await userEvent.click(input)
      input.setSelectionRange(input.value.length, input.value.length)

      // Delete the last decimal (7)
      await userEvent.keyboard('{Backspace>2}')

      expect(input).toHaveValue('123.00')
      expect(onValueChange).toHaveBeenLastCalledWith(123)

      // Type 2 to replace
      await userEvent.keyboard('2')

      expect(input).toHaveValue('123.20')
      expect(onValueChange).toHaveBeenLastCalledWith(123.2)

      // Try to add another decimal at the end
      await userEvent.keyboard('9')

      // Should not allow it
      expect(input).toHaveValue('123.29')

      // Cursor should remain at the end
      expect(input.selectionStart).toBe(input.value.length)
      expect(input.selectionEnd).toBe(input.value.length)
    })
  })
})
