import { createContext, useContext, ReactNode } from 'react'
import { Contract } from '../utils/contract'

interface ContractContextType {
  contract: Contract | null
}

const ContractContext = createContext<ContractContextType | undefined>(undefined)

export function ContractProvider({ children }: { children: ReactNode }) {
  const contractId = import.meta.env.VITE_CONTRACT_ID || null
  const contract = contractId ? new Contract(contractId) : null

  return (
    <ContractContext.Provider value={{ contract }}>
      {children}
    </ContractContext.Provider>
  )
}

export function useContract() {
  const context = useContext(ContractContext)
  if (context === undefined) {
    throw new Error('useContract must be used within a ContractProvider')
  }
  return context
}

