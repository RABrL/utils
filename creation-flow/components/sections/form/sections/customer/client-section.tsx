'use client'

import { useInvoiceCreationFlowContext } from '@/content/invoices/creation-flow/provider'
import { Customer, CustomerMinimalList } from '@repo/core/api/customer'
import { Invoice } from '@repo/core/api/invoice'
import { useState } from 'react'
import { useShallow } from 'zustand/shallow'
import { SectionBox } from '../components/section-box'
import { CustomerSectionCreate } from './components/create'
import { CustomerSectionEdit } from './components/edit'
import { CustomerSectionPreview } from './components/preview'
import { CustomerSectionSelector } from './components/selector'

type Props = {
  customers: CustomerMinimalList
  customer?: Customer
  invoice?: Invoice
}

export type CustomerSectionStates =
  | { state: 'select' }
  | { state: 'edit'; customer: Customer }
  | { state: 'create'; customerName: string }
  | { state: 'preview'; customer: Customer }

export function CustomerSection({ customers, customer, invoice }: Props) {
  const { pageMode, editState } = useInvoiceCreationFlowContext(
    useShallow((state) => ({
      pageMode: state.pageMode,
      editState: state.editState
    }))
  )
  const [customerSectionData, setCustomerSectionData] =
    useState<CustomerSectionStates>(
      pageMode === 'edit' && customer
        ? { state: 'preview', customer }
        : { state: 'select' }
    )
  const state = customerSectionData.state

  return (
    <SectionBox
      header="Customer"
      isFade={editState.isEditing && editState.section !== 'customer'}
    >
      {state === 'select' && (
        <CustomerSectionSelector
          customers={customers}
          invoiceUuid={invoice?.uuid}
          existingCustomer={customer}
          setCustomerSectionData={setCustomerSectionData}
        />
      )}
      {state === 'preview' && (
        <CustomerSectionPreview
          invoice={invoice}
          customer={customerSectionData.customer}
          setCustomerSectionData={setCustomerSectionData}
        />
      )}
      {state === 'create' && (
        <CustomerSectionCreate
          invoiceUuid={invoice?.uuid}
          existingCustomer={customer}
          customerName={customerSectionData.customerName}
          setCustomerSectionData={setCustomerSectionData}
        />
      )}
      {state === 'edit' && (
        <CustomerSectionEdit
          customer={customerSectionData.customer}
          setCustomerSectionData={setCustomerSectionData}
        />
      )}
    </SectionBox>
  )
}
