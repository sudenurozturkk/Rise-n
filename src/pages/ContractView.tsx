import { useParams } from 'react-router-dom'
import ContractInfo from '../components/ContractInfo'
import Card from '../components/Card'
import './ContractView.css'

export default function ContractView() {
  const { contractId } = useParams<{ contractId: string }>()

  if (!contractId) {
    return <div>Sözleşme ID bulunamadı</div>
  }

  return (
    <div className="contract-view">
      <h1 className="contract-view-title">Sözleşme Detayları</h1>
      <ContractInfo contractId={contractId} />
      <Card title="Sözleşme Bilgileri">
        <p>Sözleşme ID: {contractId}</p>
        <p>Bu sayfada sözleşme detaylarını görüntüleyebilirsiniz.</p>
      </Card>
    </div>
  )
}

