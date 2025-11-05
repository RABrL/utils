import { useEffect } from 'react'
import { useInvoiceCreationFlowContext } from '../../../../provider'

export function useEscapeKey(onEscKeyDown?: () => void) {
  const setEditState = useInvoiceCreationFlowContext(
    (state) => state.setEditState
  )
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setEditState({
          isEditing: false
        })
        onEscKeyDown?.()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [onEscKeyDown, setEditState])
}
