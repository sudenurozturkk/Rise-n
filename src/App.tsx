import { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { WalletProvider, useWallet } from './contexts/WalletContext'
import { ContractProvider } from './contexts/ContractContext'
import Header from './components/Header'
import Landing from './pages/Landing'
import TenantDashboard from './pages/TenantDashboard'
import LandlordDashboard from './pages/LandlordDashboard'
import ContractView from './pages/ContractView'
import './App.css'

function AppRoutes() {
  const { isConnected, address } = useWallet()

  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route
        path="/tenant"
        element={isConnected ? <TenantDashboard /> : <Navigate to="/" />}
      />
      <Route
        path="/landlord"
        element={isConnected ? <LandlordDashboard /> : <Navigate to="/" />}
      />
      <Route
        path="/contract/:contractId"
        element={<ContractView />}
      />
    </Routes>
  )
}

function App() {
  return (
    <WalletProvider>
      <ContractProvider>
        <Router>
          <div className="app">
            <Header />
            <main className="main-content">
              <AppRoutes />
            </main>
          </div>
        </Router>
      </ContractProvider>
    </WalletProvider>
  )
}

export default App

