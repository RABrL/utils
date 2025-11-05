'use client'

import { useInvoiceCreationFlowContext } from '@/content/invoices/creation-flow/provider'
import {
  CustomerContract,
  CustomerContractMinimal
} from '@repo/core/api/customer-contract'
import { Invoice } from '@repo/core/api/invoice'
import { Skeleton } from '@repo/ui/components/base/skeleton'
import { useState } from 'react'
import { useShallow } from 'zustand/shallow'
import { SectionBox } from '../components/section-box'
import { InvoiceContractSectionPreview } from './components/preview'
import { InvoiceContractSectionSelector } from './components/selector'

type Props = {
  invoice?: Invoice
  contract?: CustomerContract
  contracts: CustomerContractMinimal[]
}

export type ContractSectionStates =
  | { state: 'select' }
  | { state: 'preview'; contract: CustomerContract }

export function InvoiceContractSection({
  contract,
  contracts,
  invoice
}: Props) {
  const { pageMode, editState } = useInvoiceCreationFlowContext(
    useShallow((state) => ({
      pageMode: state.pageMode,
      editState: state.editState
    }))
  )
  const [contractSectionData, setContractSectionData] =
    useState<ContractSectionStates>(
      pageMode === 'edit' && contract
        ? { state: 'preview', contract }
        : { state: 'select' }
    )
  const state = contractSectionData.state

  return (
    <SectionBox header="Contract" isFade={editState.isEditing}>
      {state === 'select' && (
        <InvoiceContractSectionSelector
          contracts={contracts}
          invoiceUuid={invoice?.uuid}
          disabled={pageMode === 'create'}
          setContractSectionData={setContractSectionData}
        />
      )}
      {state === 'preview' && (
        <InvoiceContractSectionPreview
          contract={contractSectionData.contract}
        />
      )}
    </SectionBox>
  )
}

export function InvoiceContractSectionSkeleton() {
  return (
    <SectionBox header="Contract" isLoading>
      <div className="relative w-[352px] max-w-full flex-auto shrink-0">
        <Skeleton className="h-10 w-full bg-gray-200" />
      </div>
    </SectionBox>
  )
}
