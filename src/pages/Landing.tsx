import { Link } from 'react-router-dom'
import { useWallet } from '../contexts/WalletContext'
import Button from '../components/Button'
import Card from '../components/Card'
import './Landing.css'

export default function Landing() {
  const { isConnected, connect } = useWallet()

  return (
    <div className="landing">
      <section className="hero">
        <h1 className="hero-title">
          Merkezi Olmayan Kiralama Emanet Sistemi
        </h1>
        <p className="hero-subtitle">
          Stellar/Soroban blockchain üzerinde güvenli, şeffaf ve otomatik kiralama
          yönetimi
        </p>
        {!isConnected && (
          <Button onClick={connect} variant="primary" className="hero-cta">
            Freighter Cüzdanını Bağla
          </Button>
        )}
        {isConnected && (
          <div className="hero-actions">
            <Link to="/tenant">
              <Button variant="primary">Kiracı Paneli</Button>
            </Link>
            <Link to="/landlord">
              <Button variant="secondary">Ev Sahibi Paneli</Button>
            </Link>
          </div>
        )}
      </section>

      <section className="features">
        <h2 className="section-title">Özellikler</h2>
        <div className="features-grid">
          <Card title="💰 Depozito Emaneti">
            Güvenlik depozitoları akıllı sözleşmede kilitlenir, yalnızca her iki
            tarafın onayıyla serbest bırakılır.
          </Card>
          <Card title="📅 Otomatik Kira Ödemeleri">
            Aylık kira ödemeleri tam şeffaflıkla sözleşme üzerinden otomatik
            olarak yönetilir.
          </Card>
          <Card title="📊 RentScore™">
            Ödeme davranışınızı takip eden on-chain itibar sistemi (100 baz,
            +3 zamanında, -5 gecikme).
          </Card>
          <Card title="🤝 Adil Çözüm">
            Bakım/sorunlar için indirim sistemi ile depozito şeffaf şekilde
            bölüştürülür.
          </Card>
          <Card title="⏰ Gecikme Ücreti">
            Yapılandırılabilir gecikme ödeme cezaları (varsayılan %5).
          </Card>
          <Card title="🏅 Rozet Sistemi">
            İyi davranışlar için rozetler kazanın (Mükemmel Kiracı, Duyarlı Ev
            Sahibi, vb.).
          </Card>
        </div>
      </section>

      <section className="how-it-works">
        <h2 className="section-title">Nasıl Çalışır?</h2>
        <div className="steps">
          <div className="step">
            <div className="step-number">1</div>
            <h3>Sözleşme Oluştur</h3>
            <p>Ev sahibi özel şartlarla kiralama sözleşmesi oluşturur</p>
          </div>
          <div className="step">
            <div className="step-number">2</div>
            <h3>Depozito Öde</h3>
            <p>Kiracı güvenlik depozitosunu akıllı sözleşmeye yatırır</p>
          </div>
          <div className="step">
            <div className="step-number">3</div>
            <h3>Aktif Et</h3>
            <p>Her iki taraf sözleşmeyi imzalar ve kira başlar</p>
          </div>
          <div className="step">
            <div className="step-number">4</div>
            <h3>Kira Öde</h3>
            <p>Kiracı aylık kira ödemelerini yapar</p>
          </div>
          <div className="step">
            <div className="step-number">5</div>
            <h3>Onayla</h3>
            <p>Ev sahibi ödemeyi onaylar ve fonları alır</p>
          </div>
          <div className="step">
            <div className="step-number">6</div>
            <h3>Depozito Bölüştür</h3>
            <p>Kira bitince depozito adil şekilde bölüştürülür</p>
          </div>
        </div>
      </section>
    </div>
  )
}

