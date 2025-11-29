import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { setAllowed, isConnected, getUserInfo } from '@stellar/freighter-api'

interface WalletContextType {
  isConnected: boolean
  address: string | null
  connect: () => Promise<void>
  disconnect: () => void
  loading: boolean
}

const WalletContext = createContext<WalletContextType | undefined>(undefined)

export function WalletProvider({ children }: { children: ReactNode }) {
  const [isWalletConnected, setIsWalletConnected] = useState(false)
  const [address, setAddress] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    checkConnection()
  }, [])

  const checkConnection = async () => {
    try {
      const connected = await isConnected()
      if (connected) {
        const userInfo = await getUserInfo()
        if (userInfo) {
          setIsWalletConnected(true)
          setAddress(userInfo.publicKey)
        }
      }
    } catch (error) {
      console.error('Wallet connection check failed:', error)
    } finally {
      setLoading(false)
    }
  }

  const connect = async () => {
    try {
      setLoading(true)
      const allowed = await setAllowed()
      if (allowed) {
        const userInfo = await getUserInfo()
        if (userInfo) {
          setIsWalletConnected(true)
          setAddress(userInfo.publicKey)
        }
      }
    } catch (error) {
      console.error('Wallet connection failed:', error)
      throw error
    } finally {
      setLoading(false)
    }
  }

  const disconnect = () => {
    setIsWalletConnected(false)
    setAddress(null)
  }

  return (
    <WalletContext.Provider
      value={{
        isConnected: isWalletConnected,
        address,
        connect,
        disconnect,
        loading,
      }}
    >
      {children}
    </WalletContext.Provider>
  )
}

export function useWallet() {
  const context = useContext(WalletContext)
  if (context === undefined) {
    throw new Error('useWallet must be used within a WalletProvider')
  }
  return context
}

