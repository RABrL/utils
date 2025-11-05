'use client'

import { createContext, useContext, useRef } from 'react'
import { useStore } from 'zustand'
import {
  createInvoiceCreationFlowStore,
  InvoiceCreationFlowProps,
  InvoiceCreationFlowState,
  InvoiceCreationFlowStore
} from './store'

const InvoicesCreationFlowContext =
  createContext<InvoiceCreationFlowStore | null>(null)

type InvoicesCreationFlowProviderProps =
  React.PropsWithChildren<InvoiceCreationFlowProps>

export function InvoicesCreationFlowProvider({
  children,
  ...props
}: InvoicesCreationFlowProviderProps) {
  const storeRef = useRef<InvoiceCreationFlowStore>()
  if (!storeRef.current) {
    storeRef.current = createInvoiceCreationFlowStore(props)
  }

  return (
    <InvoicesCreationFlowContext.Provider value={storeRef.current}>
      {children}
    </InvoicesCreationFlowContext.Provider>
  )
}

export function useInvoiceCreationFlowContext<T>(
  selector: (state: InvoiceCreationFlowState) => T
): T {
  const store = useContext(InvoicesCreationFlowContext)
  if (!store)
    throw new Error('Missing InvoicesCreationFlowContext.Provider in the tree')
  return useStore(store, selector)
}
