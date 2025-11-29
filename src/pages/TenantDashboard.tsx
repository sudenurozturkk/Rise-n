import { useState, useEffect } from 'react'
import { useWallet } from '../contexts/WalletContext'
import { useContract } from '../contexts/ContractContext'
import Card from '../components/Card'
import Button from '../components/Button'
import ContractInfo from '../components/ContractInfo'
import Stepper from '../components/Stepper'
import Toast from '../components/Toast'
import './Dashboard.css'

export default function TenantDashboard() {
  const { address } = useWallet()
  const { contract } = useContract()
  const [status, setStatus] = useState<string>('')
  const [currentMonth, setCurrentMonth] = useState<number>(1)
  const [monthlyRent, setMonthlyRent] = useState<bigint>(BigInt(0))
  const [depositAmount, setDepositAmount] = useState<bigint>(BigInt(0))
  const [loading, setLoading] = useState(false)
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' | 'warning' } | null>(null)

  useEffect(() => {
    if (contract) {
      loadContractData()
    }
  }, [contract])

  const loadContractData = async () => {
    if (!contract) return
    try {
      const data = await contract.getContractData()
      setStatus(data.status)
      setCurrentMonth(data.current_month || 1)
      setMonthlyRent(data.monthly_rent || BigInt(0))
      setDepositAmount(data.deposit_amount || BigInt(0))
    } catch (error) {
      console.error('Error loading contract data:', error)
    }
  }

  const handlePayDeposit = async () => {
    if (!contract) return
    setLoading(true)
    try {
      await contract.payDeposit()
      setToast({ message: 'Depozito başarıyla ödendi!', type: 'success' })
      await loadContractData()
    } catch (error: any) {
      setToast({ message: error.message || 'Depozito ödeme hatası', type: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const handlePayRent = async () => {
    if (!contract) return
    setLoading(true)
    try {
      await contract.payRent(currentMonth)
      setToast({ message: `Ay ${currentMonth} kirası ödendi!`, type: 'success' })
      await loadContractData()
    } catch (error: any) {
      setToast({ message: error.message || 'Kira ödeme hatası', type: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const handleSignContract = async () => {
    if (!contract) return
    setLoading(true)
    try {
      await contract.signContract()
      setToast({ message: 'Sözleşme imzalandı!', type: 'success' })
      await loadContractData()
    } catch (error: any) {
      setToast({ message: error.message || 'İmzalama hatası', type: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const formatAmount = (amount: bigint) => {
    return (Number(amount) / 1_000_000).toFixed(2)
  }

  const steps = [
    { id: '1', label: 'Sözleşme Oluştur', completed: status !== 'Draft', active: status === 'Draft' },
    { id: '2', label: 'Depozito Öde', completed: status === 'DraftWithDeposit' || status === 'Active', active: status === 'Draft' },
    { id: '3', label: 'İmzala', completed: false, active: status === 'DraftWithDeposit' },
    { id: '4', label: 'Aktif', completed: status === 'Active', active: status === 'Active' },
  ]

  return (
    <div className="dashboard">
      <h1 className="dashboard-title">Kiracı Paneli</h1>
      {address && (
        <p className="dashboard-subtitle">Cüzdan: {address.slice(0, 8)}...{address.slice(-6)}</p>
      )}

      {contract && (
        <>
          <ContractInfo contractId={import.meta.env.VITE_CONTRACT_ID || ''} />
          
          <Card title="Sözleşme Süreci">
            <Stepper steps={steps} />
          </Card>

          <div className="dashboard-actions">
            {status === 'Draft' && (
              <Card title="Depozito Ödeme">
                <p>Depozito Tutarı: {formatAmount(depositAmount)} XLM</p>
                <Button
                  onClick={handlePayDeposit}
                  variant="primary"
                  loading={loading}
                  fullWidth
                >
                  Depozito Öde
                </Button>
              </Card>
            )}

            {status === 'DraftWithDeposit' && (
              <Card title="Sözleşme İmzalama">
                <p>Sözleşmeyi imzalamak için butona tıklayın</p>
                <Button
                  onClick={handleSignContract}
                  variant="primary"
                  loading={loading}
                  fullWidth
                >
                  Sözleşmeyi İmzala
                </Button>
              </Card>
            )}

            {status === 'Active' && (
              <Card title="Kira Ödeme">
                <p>Mevcut Ay: {currentMonth}</p>
                <p>Kira Tutarı: {formatAmount(monthlyRent)} XLM</p>
                <Button
                  onClick={handlePayRent}
                  variant="primary"
                  loading={loading}
                  fullWidth
                >
                  Kira Öde
                </Button>
              </Card>
            )}
          </div>
        </>
      )}

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  )
}

