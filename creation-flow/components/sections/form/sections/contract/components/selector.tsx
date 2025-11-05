import { getCustomerContract } from '@/actions/customer-contract'
import { updateInvoice } from '@/actions/invoice'
import { ContractStatusMap } from '@/components/contracts/status-label'
import { Text } from '@/components/text'
import { useInvoiceCreationFlowContext } from '@/content/invoices/creation-flow/provider'
import { CustomerContractMinimal } from '@repo/core/api/customer-contract'
import {
  ComboboxOption,
  InputCombobox
} from '@repo/ui/components/base/input-combobox'
import { toast } from '@repo/ui/hooks/use-toast'
import { ContractSectionStates } from '../client-section'

export function InvoiceContractSectionSelector({
  contracts,
  invoiceUuid,
  disabled,
  setContractSectionData
}: {
  contracts: CustomerContractMinimal[]
  invoiceUuid?: string
  disabled?: boolean
  setContractSectionData: (data: ContractSectionStates) => void
}) {
  const setIsLoading = useInvoiceCreationFlowContext(
    (state) => state.setIsLoading
  )

  // Convert contracts to ComboboxOption format
  const contractOptions: ComboboxOption<{ status: string }>[] = contracts.map(
    (contract) => ({
      value: contract.uuid,
      label: `${contract.customerName ? contract.customerName : 'Unnamed'} contract`,
      searchValue:
        `${contract.customerName || ''} ${contract.contractStatus || ''}`.trim(),
      additionalInfo: {
        status: contract.contractStatus
          ? ContractStatusMap[contract.contractStatus]
          : ''
      }
    })
  )

  const handleUpdateInvoice = async (contractUuid: string) => {
    if (!invoiceUuid) return

    setIsLoading(true)
    // 1. get contract info
    const [contractError, contract] = await getCustomerContract(contractUuid)

    if (contractError) {
      toast({
        title: 'Error getting customer info',
        description: contractError.message,
        variant: 'destructive'
      })
      setIsLoading(false)
      return
    }

    // optimistic update
    setContractSectionData({
      state: 'preview',
      contract
    })

    // 2. update invoice
    const [error] = await updateInvoice({
      invoiceUuid,
      payload: {
        customerContractUuid: contractUuid
      }
    })

    setIsLoading(false)

    if (error) {
      toast({
        title: 'Error updating invoice',
        description: error.message,
        variant: 'destructive'
      })
      // rollback optimistic update
      setContractSectionData({
        state: 'select'
      })
    }
  }

  return (
    <div className="relative w-[352px] max-w-full flex-auto shrink-0">
      <InputCombobox
        disabled={disabled}
        options={contractOptions}
        placeholder="Find a contract..."
        emptyMessage="No contracts found."
        onSelect={handleUpdateInvoice}
        className="w-full"
        inputClassName="w-full"
        popoverClassName="@[480px]:w-[480px] @[1024px]:w-[608px]"
        renderOption={(option) => (
          <div className="flex items-center gap-2">
            <Text variant="span" className="font-medium">
              {option.label}
            </Text>
            {option.additionalInfo?.status && (
              <Text variant="span" className="text-muted-foreground">
                {option.additionalInfo.status}
              </Text>
            )}
          </div>
        )}
      />
    </div>
  )
}
