import { create } from 'zustand'

type EditableSectionsType = 'customer' | 'invoiceDetails' | 'items'

type EditStateType =
  | { isEditing: false; section?: never }
  | { isEditing: true; section: EditableSectionsType }

export type InvoiceCreationFlowProps = {
  pageMode: 'create' | 'edit'
}

export type InvoiceCreationFlowState = InvoiceCreationFlowProps & {
  editState: EditStateType
  isLoading: boolean
  isDragging: boolean
  setIsDragging: (data: boolean) => void
  setIsLoading: (data: boolean) => void
  setEditState: (editState: EditStateType) => void
}

export type InvoiceCreationFlowStore = ReturnType<
  typeof createInvoiceCreationFlowStore
>

export const createInvoiceCreationFlowStore = (
  initProps?: InvoiceCreationFlowProps
) => {
  const DEFAULT_PROPS: InvoiceCreationFlowProps = {
    pageMode: 'create'
  }
  const initialProps = { ...DEFAULT_PROPS, ...initProps }
  return create<InvoiceCreationFlowState>((set) => ({
    ...initialProps,
    editState: { isEditing: false },
    isLoading: false,
    isDragging: false,
    setIsDragging: (data) => set({ isDragging: data }),
    setIsLoading: (data) => set({ isLoading: data }),
    setEditState: (editState) => set({ editState })
  }))
}

interface InvoiceCreationFlowHeaderStoreState {
  showPreview: boolean
  setShowPreview: (showPreview: boolean) => void
}

export const useInvoiceCreationFlowHeaderStore =
  create<InvoiceCreationFlowHeaderStoreState>((set) => ({
    showPreview: true,
    setShowPreview: (showPreview: boolean) => set({ showPreview })
  }))
