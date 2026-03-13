import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Navbar from './components/Navbar'
import ConnectWalletModal from './components/ConnectWalletModal'
import TransferModal from './components/TransferModal'
import HomePage from './pages/HomePage'
import DashboardPage from './pages/DashboardPage'
import WithdrawPage from './pages/WithdrawPage'
import { WalletProvider, useWallet } from './context/WalletContext'

function AppLayout() {
  const { showConnectModal, showTransferModal } = useWallet()

  return (
    <div className="min-h-screen bg-binance-bg flex flex-col">
      <Navbar />

      <div className="flex flex-col flex-1 pt-14">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/dashboard" element={<Navigate to="/dashboard/spot" replace />} />
          <Route path="/dashboard/:section" element={<DashboardPage />} />
          <Route path="/withdraw" element={<WithdrawPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>

      {/* Chat Button */}
      <button className="fixed bottom-6 right-6 w-12 h-12 bg-binance-yellow hover:bg-binance-yellow-hover text-binance-bg rounded-full flex items-center justify-center shadow-lg transition-colors z-40">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2C6.48 2 2 6.48 2 12c0 1.85.5 3.58 1.38 5.07L2 22l4.93-1.38C8.42 21.5 10.15 22 12 22c5.52 0 10-4.48 10-10S17.52 2 12 2zm0 18c-1.67 0-3.22-.49-4.52-1.33l-.32-.2-3.32.93.93-3.32-.2-.32C3.49 15.22 3 13.67 3 12c0-4.97 4.03-9 9-9s9 4.03 9 9-4.03 9-9 9zm4.5-6.75c-.25-.12-1.47-.72-1.7-.8-.23-.08-.4-.12-.56.12-.17.25-.64.8-.79.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.13-.14.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.22.25-.86.85-.86 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.14-1.18-.06-.11-.23-.17-.48-.29z"/>
        </svg>
      </button>

      {showConnectModal && <ConnectWalletModal />}
      {showTransferModal && <TransferModal />}
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <WalletProvider>
        <AppLayout />
      </WalletProvider>
    </BrowserRouter>
  )
}
