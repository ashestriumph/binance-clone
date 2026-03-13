import { X, Loader2, CheckCircle2, ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import { useWallet } from '../context/WalletContext'
import { useTranslation } from 'react-i18next'

const WALLETS = [
  {
    id: 'metamask',
    name: 'MetaMask',
    description: 'Connect using browser wallet',
    color: '#E2761B',
    icon: (
      <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" width="32" height="32">
        <path d="M35.4 4L22.1 13.7l2.4-5.8L35.4 4z" fill="#E17726" stroke="#E17726" strokeWidth="0.25"/>
        <path d="M4.6 4l13.2 9.8-2.3-5.9L4.6 4z" fill="#E27625" stroke="#E27625" strokeWidth="0.25"/>
        <path d="M30.4 27.5l-3.5 5.4 7.5 2.1 2.1-7.3-6.1-.2z" fill="#E27625" stroke="#E27625" strokeWidth="0.25"/>
        <path d="M3.5 27.7l2.1 7.3 7.5-2.1-3.5-5.4-6.1.2z" fill="#E27625" stroke="#E27625" strokeWidth="0.25"/>
        <path d="M12.7 18.2l-2 3.1 7.1.3-.2-7.7-4.9 4.3z" fill="#E27625" stroke="#E27625" strokeWidth="0.25"/>
        <path d="M27.3 18.2l-5-4.4-.2 7.8 7.2-.3-2-3.1z" fill="#E27625" stroke="#E27625" strokeWidth="0.25"/>
        <path d="M12.7 32.9l4.3-2.1-3.7-2.9-.6 5z" fill="#E27625" stroke="#E27625" strokeWidth="0.25"/>
        <path d="M23 30.8l4.3 2.1-.6-5-3.7 2.9z" fill="#E27625" stroke="#E27625" strokeWidth="0.25"/>
      </svg>
    ),
  },
  {
    id: 'walletconnect',
    name: 'WalletConnect',
    description: 'Scan with your mobile wallet',
    color: '#3B99FC',
    icon: (
      <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" width="32" height="32">
        <rect width="40" height="40" rx="8" fill="#3B99FC"/>
        <path d="M12 17.5c4.4-4.4 11.6-4.4 16 0l.5.5c.2.2.2.6 0 .8l-1.8 1.8c-.1.1-.3.1-.4 0l-.7-.7c-3.1-3-8-3-11.1 0l-.8.7c-.1.1-.3.1-.4 0l-1.8-1.8c-.2-.2-.2-.6 0-.8l.5-.5zm19.8 3.7l1.6 1.6c.2.2.2.6 0 .8l-7.2 7.2c-.2.2-.6.2-.8 0l-5.1-5.1c-.1-.1-.2-.1-.2 0l-5.1 5.1c-.2.2-.6.2-.8 0l-7.2-7.2c-.2-.2-.2-.6 0-.8l1.6-1.6c.2-.2.6-.2.8 0l5.1 5.1c.1.1.2.1.2 0l5.1-5.1c.2-.2.6-.2.8 0l5.1 5.1c.1.1.2.1.2 0l5.1-5.1c.2-.2.6-.2.8 0z" fill="white"/>
      </svg>
    ),
  },
  {
    id: 'coinbase',
    name: 'Coinbase Wallet',
    description: 'Connect with Coinbase app',
    color: '#0052FF',
    icon: (
      <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" width="32" height="32">
        <rect width="40" height="40" rx="8" fill="#0052FF"/>
        <circle cx="20" cy="20" r="11" fill="white"/>
        <path d="M20 12c-4.4 0-8 3.6-8 8s3.6 8 8 8 8-3.6 8-8-3.6-8-8-8zm0 13.5c-3 0-5.5-2.5-5.5-5.5S17 14.5 20 14.5s5.5 2.5 5.5 5.5-2.5 5.5-5.5 5.5z" fill="#0052FF"/>
        <rect x="16.5" y="18" width="7" height="4" rx="2" fill="#0052FF"/>
      </svg>
    ),
  },
  {
    id: 'trustwallet',
    name: 'Trust Wallet',
    description: 'Mobile & desktop crypto wallet',
    color: '#3375BB',
    icon: (
      <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" width="32" height="32">
        <rect width="40" height="40" rx="8" fill="#3375BB"/>
        <path d="M20 8l10 4.5v6c0 5.5-4.2 10.7-10 12.5-5.8-1.8-10-7-10-12.5v-6L20 8z" fill="white"/>
        <path d="M17 19l2.5 2.5L23 17" stroke="#3375BB" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
  },
]

type Step = 'select' | 'connecting' | 'connected'

export default function ConnectWalletModal() {
  const { setShowConnectModal, connect, address } = useWallet()
  const { t } = useTranslation()
  const [step, setStep] = useState<Step>('select')
  const [selectedWallet, setSelectedWallet] = useState<string | null>(null)

  const handleSelect = async (walletId: string) => {
    setSelectedWallet(walletId)
    setStep('connecting')
    await connect(walletId)
    setStep('connected')
  }

  const handleClose = () => {
    if (step === 'connecting') return
    setShowConnectModal(false)
    if (step === 'connected') {
      setStep('select')
    }
  }

  const walletLabel = WALLETS.find((w) => w.id === selectedWallet)?.name

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={handleClose}
      />

      {/* Modal */}
      <div className="relative bg-binance-bg-card border border-binance-border rounded-2xl w-full max-w-md overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-binance-border">
          <h2 className="text-lg font-semibold text-white">
            {step === 'select' && t('connectWallet.titleSelect')}
            {step === 'connecting' && t('connectWallet.titleConnecting')}
            {step === 'connected' && t('connectWallet.titleConnected')}
          </h2>
          {step !== 'connecting' && (
            <button
              onClick={handleClose}
              className="text-binance-text-secondary hover:text-white transition-colors"
            >
              <X size={20} />
            </button>
          )}
        </div>

        {/* Content */}
        <div className="p-6">
          {/* STEP: SELECT WALLET */}
          {step === 'select' && (
            <div className="space-y-3">
              <p className="text-sm text-binance-text-secondary mb-4">
                {t('connectWallet.subtitle')}
              </p>
              {WALLETS.map((wallet) => (
                <button
                  key={wallet.id}
                  onClick={() => handleSelect(wallet.id)}
                  className="w-full flex items-center gap-4 p-4 rounded-xl border border-binance-border hover:border-binance-yellow hover:bg-binance-bg-hover transition-all group"
                >
                  <div className="w-10 h-10 rounded-xl overflow-hidden flex items-center justify-center shrink-0">
                    {wallet.icon}
                  </div>
                  <div className="text-left flex-1">
                    <div className="text-sm font-semibold text-white group-hover:text-binance-yellow transition-colors">
                      {wallet.name}
                    </div>
                    <div className="text-xs text-binance-text-secondary">{t(`connectWallet.walletDesc.${wallet.id}`)}</div>
                  </div>
                  <div className="text-binance-text-secondary group-hover:text-binance-yellow transition-colors">›</div>
                </button>
              ))}

              {/* Security note */}
              <div className="flex items-start gap-2 mt-4 p-3 bg-binance-bg-secondary rounded-lg">
                <ShieldCheck size={14} className="text-binance-green mt-0.5 shrink-0" />
                <p className="text-xs text-binance-text-secondary">
                  {t('connectWallet.securityNote')}
                </p>
              </div>
            </div>
          )}

          {/* STEP: CONNECTING */}
          {step === 'connecting' && (
            <div className="flex flex-col items-center py-8 gap-5">
              <div className="relative">
                <div className="w-20 h-20 rounded-full border-2 border-binance-border flex items-center justify-center">
                  {WALLETS.find((w) => w.id === selectedWallet)?.icon}
                </div>
                <div className="absolute -bottom-1 -right-1">
                  <Loader2 size={22} className="text-binance-yellow animate-spin" />
                </div>
              </div>
              <div className="text-center">
                <p className="text-base font-semibold text-white">{t('connectWallet.connectingTo', { wallet: walletLabel })}</p>
                <p className="text-sm text-binance-text-secondary mt-1">
                  {t('connectWallet.waitingConfirmation')}
                </p>
              </div>
              <div className="flex gap-1.5">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="w-2 h-2 rounded-full bg-binance-yellow"
                    style={{ animation: `pulse 1.2s ease-in-out ${i * 0.4}s infinite` }}
                  />
                ))}
              </div>
            </div>
          )}

          {/* STEP: CONNECTED */}
          {step === 'connected' && (
            <div className="flex flex-col items-center py-6 gap-5">
              <div className="relative">
                <div className="w-20 h-20 rounded-full border-2 border-binance-green flex items-center justify-center bg-binance-green/10">
                  <CheckCircle2 size={36} className="text-binance-green" />
                </div>
              </div>

              <div className="text-center">
                <p className="text-base font-semibold text-white">
                  {t('connectWallet.connectedTitle', { wallet: walletLabel })}
                </p>
                <p className="text-sm text-binance-text-secondary mt-1">
                  {t('connectWallet.activeOn')}
                </p>
              </div>

              {/* Address card */}
              <div className="w-full bg-binance-bg-secondary border border-binance-border rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-binance-text-secondary">{t('connectWallet.address')}</span>
                  <span className="text-xs text-binance-green">● {t('connectWallet.connected')}</span>
                </div>
                <div className="text-sm font-mono text-binance-text break-all bg-binance-bg rounded-lg px-3 py-2">
                  {address}
                </div>
                <div className="flex items-center justify-between pt-1 border-t border-binance-border">
                  <span className="text-xs text-binance-text-secondary">{t('connectWallet.balance')}</span>
                  <span className="text-sm font-semibold text-white flex items-center gap-1.5">
                    <span className="w-4 h-4 rounded-full bg-[#26A17B] flex items-center justify-center text-white text-[9px] font-bold">₮</span>
                    2,103.12 USDT
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-binance-text-secondary">{t('connectWallet.network')}</span>
                  <span className="text-xs text-binance-text flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-[#627EEA]" />
                    {t('connectWallet.networkName')}
                  </span>
                </div>
              </div>

              <button
                onClick={() => {
                  setShowConnectModal(false)
                  setStep('select')
                }}
                className="w-full bg-binance-yellow hover:bg-binance-yellow-hover text-binance-bg font-semibold py-3 rounded-xl transition-colors"
              >
                {t('connectWallet.startTrading')}
              </button>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 0.3; transform: scale(0.8); }
          50% { opacity: 1; transform: scale(1.2); }
        }
      `}</style>
    </div>
  )
}
