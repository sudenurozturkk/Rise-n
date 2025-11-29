import { useState, useEffect } from 'react'
import { useWallet } from '../contexts/WalletContext'
import { useContract } from '../contexts/ContractContext'
import Card from '../components/Card'
import Button from '../components/Button'
import ContractInfo from '../components/ContractInfo'
import Toast from '../components/Toast'
import './Dashboard.css'

export default function LandlordDashboard() {
  const { address } = useWallet()
  const { contract } = useContract()
  const [status, setStatus] = useState<string>('')
  const [currentMonth, setCurrentMonth] = useState<number>(1)
  const [loading, setLoading] = useState(false)
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' | 'warning' } | null>(null)
  const [settleLandlordShare, setSettleLandlordShare] = useState<string>('')
  const [settleTenantShare, setSettleTenantShare] = useState<string>('')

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
    } catch (error) {
      console.error('Error loading contract data:', error)
    }
  }

  const handleApproveRent = async (month: number) => {
    if (!contract) return
    setLoading(true)
    try {
      await contract.approveRentForMonth(month)
      setToast({ message: `Ay ${month} kirası onaylandı!`, type: 'success' })
      await loadContractData()
    } catch (error: any) {
      setToast({ message: error.message || 'Onaylama hatası', type: 'error' })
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

  const handleActivateContract = async () => {
    if (!contract) return
    setLoading(true)
    try {
      await contract.activateContract()
      setToast({ message: 'Sözleşme aktif edildi!', type: 'success' })
      await loadContractData()
    } catch (error: any) {
      setToast({ message: error.message || 'Aktivasyon hatası', type: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const handleSettleDeposit = async () => {
    if (!contract) return
    const landlordShare = BigInt(Math.floor(parseFloat(settleLandlordShare) * 1_000_000))
    const tenantShare = BigInt(Math.floor(parseFloat(settleTenantShare) * 1_000_000))
    
    setLoading(true)
    try {
      await contract.settleDeposit(landlordShare, tenantShare)
      setToast({ message: 'Depozito başarıyla bölüştürüldü!', type: 'success' })
      await loadContractData()
    } catch (error: any) {
      setToast({ message: error.message || 'Depozito bölüştürme hatası', type: 'error' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="dashboard">
      <h1 className="dashboard-title">Ev Sahibi Paneli</h1>
      {address && (
        <p className="dashboard-subtitle">Cüzdan: {address.slice(0, 8)}...{address.slice(-6)}</p>
      )}

      {contract && (
        <>
          <ContractInfo contractId={import.meta.env.VITE_CONTRACT_ID || ''} />

          <div className="dashboard-actions">
            {status === 'DraftWithDeposit' && (
              <>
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
                <Card title="Sözleşmeyi Aktif Et">
                  <p>Her iki taraf imzaladıktan sonra sözleşmeyi aktif edebilirsiniz</p>
                  <Button
                    onClick={handleActivateContract}
                    variant="success"
                    loading={loading}
                    fullWidth
                  >
                    Sözleşmeyi Aktif Et
                  </Button>
                </Card>
              </>
            )}

            {status === 'Active' && (
              <Card title="Kira Onaylama">
                <p>Mevcut Ay: {currentMonth}</p>
                <Button
                  onClick={() => handleApproveRent(currentMonth)}
                  variant="success"
                  loading={loading}
                  fullWidth
                >
                  Kira Ödemesini Onayla
                </Button>
              </Card>
            )}

            {(status === 'Active' || status === 'Ended') && (
              <Card title="Depozito Bölüştürme">
                <div className="form-group">
                  <label>Ev Sahibi Payı (XLM)</label>
                  <input
                    type="number"
                    value={settleLandlordShare}
                    onChange={(e) => setSettleLandlordShare(e.target.value)}
                    placeholder="0.00"
                    step="0.01"
                  />
                </div>
                <div className="form-group">
                  <label>Kiracı Payı (XLM)</label>
                  <input
                    type="number"
                    value={settleTenantShare}
                    onChange={(e) => setSettleTenantShare(e.target.value)}
                    placeholder="0.00"
                    step="0.01"
                  />
                </div>
                <Button
                  onClick={handleSettleDeposit}
                  variant="primary"
                  loading={loading}
                  fullWidth
                >
                  Depozitoyu Bölüştür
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

