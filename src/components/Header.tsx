import { Link, useLocation } from 'react-router-dom'
import { useWallet } from '../contexts/WalletContext'
import './Header.css'

export default function Header() {
  const { isConnected, address, connect, disconnect, loading } = useWallet()
  const location = useLocation()

  const formatAddress = (addr: string | null) => {
    if (!addr) return ''
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`
  }

  return (
    <header className="header">
      <div className="header-container">
        <Link to="/" className="logo">
          <span className="logo-icon">🏠</span>
          <span className="logo-text">Smart Rent Vault</span>
        </Link>

        <nav className="nav">
          {isConnected && (
            <>
              <Link
                to="/tenant"
                className={location.pathname === '/tenant' ? 'active' : ''}
              >
                Kiracı
              </Link>
              <Link
                to="/landlord"
                className={location.pathname === '/landlord' ? 'active' : ''}
              >
                Ev Sahibi
              </Link>
            </>
          )}
        </nav>

        <div className="wallet-section">
          {loading ? (
            <span className="loading">Yükleniyor...</span>
          ) : isConnected ? (
            <div className="wallet-info">
              <span className="address">{formatAddress(address)}</span>
              <button onClick={disconnect} className="btn-disconnect">
                Bağlantıyı Kes
              </button>
            </div>
          ) : (
            <button onClick={connect} className="btn-connect">
              Freighter Bağla
            </button>
          )}
        </div>
      </div>
    </header>
  )
}

