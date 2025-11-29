import { useEffect, useState } from 'react'
import { useContract } from '../contexts/ContractContext'
import Card from './Card'
import './ContractInfo.css'

interface ContractInfoProps {
  contractId: string
}

export default function ContractInfo({ contractId }: ContractInfoProps) {
  const { contract } = useContract()
  const [status, setStatus] = useState<string>('Yükleniyor...')
  const [tenantScore, setTenantScore] = useState<number>(0)
  const [landlordScore, setLandlordScore] = useState<number>(0)
  const [isSigned, setIsSigned] = useState<boolean>(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!contract) return

    const loadData = async () => {
      try {
        setLoading(true)
        const [contractStatus, score, landlordSc, signed] = await Promise.all([
          contract.getStatus(),
          contract.getTenantScore(),
          contract.getLandlordScore(),
          contract.isFullySigned(),
        ])

        setStatus(contractStatus)
        setTenantScore(score)
        setLandlordScore(landlordSc)
        setIsSigned(signed)
      } catch (error) {
        console.error('Error loading contract data:', error)
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [contract, contractId])

  const getStatusText = (status: string) => {
    const statusMap: Record<string, string> = {
      Draft: 'Taslak',
      DraftWithDeposit: 'Depozito Ödendi',
      Active: 'Aktif',
      Ended: 'Sonlandı',
      PendingTransfer: 'Transfer Bekliyor',
    }
    return statusMap[status] || status
  }

  if (loading) {
    return <Card title="Sözleşme Bilgileri">Yükleniyor...</Card>
  }

  return (
    <Card title="Sözleşme Bilgileri">
      <div className="contract-info">
        <div className="info-row">
          <span className="info-label">Sözleşme ID:</span>
          <span className="info-value">{contractId.slice(0, 8)}...</span>
        </div>
        <div className="info-row">
          <span className="info-label">Durum:</span>
          <span className={`status-badge status-${status.toLowerCase()}`}>
            {getStatusText(status)}
          </span>
        </div>
        <div className="info-row">
          <span className="info-label">İmzalandı:</span>
          <span className={isSigned ? 'status-success' : 'status-warning'}>
            {isSigned ? '✓ Evet' : '✗ Hayır'}
          </span>
        </div>
        <div className="scores">
          <div className="score-item">
            <span className="score-label">Kiracı Skoru</span>
            <span className="score-value">{tenantScore}</span>
          </div>
          <div className="score-item">
            <span className="score-label">Ev Sahibi Skoru</span>
            <span className="score-value">{landlordScore}</span>
          </div>
        </div>
      </div>
    </Card>
  )
}

