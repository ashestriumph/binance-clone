import { useState } from 'react'
import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { sendOtpEmail } from '../services/emailService'
import { verifyTOTP, TOTP_SECRET, TOTP_URI } from '../utils/totp'
import {
  Search, ChevronRight, CheckCircle2, Loader2, Copy,
  ExternalLink, AlertCircle, ChevronDown, ChevronUp, Upload, Download,
  LayoutGrid, MinusSquare, X, Info,
} from 'lucide-react'
import { useWallet } from '../context/WalletContext'
import { Transaction } from '../context/WalletContext'

const COINS = [
  { symbol: 'USDT',  name: 'TetherUS',      iconBg: '#26A17B', initial: '₮', balance: 54653,     usd: 54653    },
  { symbol: 'FUSDT', name: 'Frapped USDT',   iconBg: '#26A17B', initial: '₮', balance: 0,         usd: 0        },
  { symbol: 'USDTE', name: 'Tether USD',     iconBg: '#26A17B', initial: '₮', balance: 0,         usd: 0        },
]

const NETWORKS = [
  { id: 'bsc',      label: 'BNB Smart Chain', short: 'BEP20',    arrival: 1,  fee: 0.01,  feeUsd: 0.01,  addrType: 'eth'  },
  { id: 'opbnb',    label: 'opBNB',           short: 'OPBNB',    arrival: 4,  fee: 0.015, feeUsd: 0.02,  addrType: 'eth'  },
  { id: 'eth',      label: 'Ethereum (ERC20)', short: 'ETH',      arrival: 2,  fee: 0.5,   feeUsd: 0.50,  addrType: 'eth'  },
  { id: 'trc20',    label: 'Tron (TRC20)',    short: 'TRC20',    arrival: 1,  fee: 1.0,   feeUsd: 1.00,  addrType: 'tron' },
  { id: 'plasma',   label: 'Plasma',          short: 'PLASMA',   arrival: 1,  fee: 0.012, feeUsd: 0.01,  addrType: 'eth'  },
  { id: 'pol',      label: 'Polygon POS',     short: 'POL',      arrival: 1,  fee: 0.07,  feeUsd: 0.07,  addrType: 'eth'  },
  { id: 'celo',     label: 'CELO',            short: 'CELO',     arrival: 4,  fee: 0.05,  feeUsd: 0.05,  addrType: 'eth'  },
  { id: 'arbitrum', label: 'Arbitrum One',    short: 'ARBITRUM', arrival: 1,  fee: 0.1,   feeUsd: 0.10,  addrType: 'eth'  },
  { id: 'avaxc',    label: 'AVAX C-Chain',    short: 'AVAXC',    arrival: 1,  fee: 0.04,  feeUsd: 0.04,  addrType: 'eth'  },
]


type WithdrawStep = 'coin' | 'address' | 'amount' | 'processing' | 'success'

function DiamondStep({ num, active }: { num: number; active: boolean }) {
  return (
    <div className="relative w-5 h-5 shrink-0">
      <svg width="20" height="20" viewBox="0 0 20 20">
        <polygon points="10,1 19,10 10,19 1,10" fill={active ? '#EAECEF' : '#474D57'} />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-[9px] font-bold text-[#0B0E11]">
        {num}
      </span>
    </div>
  )
}

function StepDot({ num, active, done }: { num: number; active: boolean; done: boolean }) {
  if (done) return (
    <div className="w-5 h-5 rounded-full bg-[#F0B90B] flex items-center justify-center shrink-0">
      <span className="text-[9px] font-bold text-[#0B0E11]">✓</span>
    </div>
  )
  return (
    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${active ? 'border-[#EAECEF]' : 'border-[#474D57]'}`}>
      <span className={`text-[9px] font-bold ${active ? 'text-[#EAECEF]' : 'text-[#474D57]'}`}>{num}</span>
    </div>
  )
}

export default function WithdrawPage() {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const { usdtBalance, sendTransfer, status, transactions } = useWallet()
  const isConnected = status === 'connected'

  const [step, setStep] = useState<WithdrawStep>('coin')
  const [coinSearch, setCoinSearch] = useState('')
  const [selectedCoin, setSelectedCoin] = useState<typeof COINS[0] | null>(null)
  const [network, setNetwork] = useState(NETWORKS[0])
  const [showNetworkDrop, setShowNetworkDrop] = useState(false)
  const [toAddress, setToAddress] = useState('')
  const [amount, setAmount] = useState('')
  const [tx, setTx] = useState<Transaction | null>(null)
  const [copied, setCopied] = useState(false)
  const [hideErrors, setHideErrors] = useState(true)
  const [recentTab, setRecentTab] = useState<'address' | 'user'>('address')
  const [withdrawTab, setWithdrawTab] = useState<'address' | 'user'>('address')
  const [showConfirm, setShowConfirm] = useState(false)
  const [showPasskey, setShowPasskey] = useState(false)
  const [showSecurityVerif, setShowSecurityVerif] = useState(false)
  const [showAuthApp, setShowAuthApp] = useState(false)
  const [showEmailVerif, setShowEmailVerif] = useState(false)
  const [authAppVerified, setAuthAppVerified] = useState(false)
  const [emailVerified, setEmailVerified] = useState(false)
  const [authAppInput, setAuthAppInput] = useState('')
  const [authAppError, setAuthAppError] = useState(false)
  const [emailVerifCode, setEmailVerifCode] = useState('')
  const [emailVerifInput, setEmailVerifInput] = useState('')
  const [emailVerifError, setEmailVerifError] = useState(false)


  const numAmount = parseFloat(amount) || 0
  const fee = network.fee
  const available = isConnected ? usdtBalance : 0
  const isEthAddress = toAddress.startsWith('0x') && toAddress.length === 42
  const isTronAddress = toAddress.startsWith('T') && toAddress.length === 34
  const isValidAddress = network.addrType === 'tron' ? isTronAddress : isEthAddress
  const canWithdraw = numAmount >= 10 && numAmount <= available - fee && isValidAddress

  const filteredCoins = COINS.filter(c =>
    c.symbol.toLowerCase().includes(coinSearch.toLowerCase()) ||
    c.name.toLowerCase().includes(coinSearch.toLowerCase())
  )

  const handleSelectCoin = (coin: typeof COINS[0]) => {
    if (coin.symbol !== 'USDT' || !isConnected) return
    setSelectedCoin(coin)
    setStep('address')
  }

  const handleSend = async () => {
    if (!canWithdraw) return
    setStep('processing')
    try {
      const result = await sendTransfer(toAddress, numAmount)
      setTx(result)
      setStep('success')
    } catch {
      setStep('coin')
    }
  }

  const openOtpAfterPasskey = () => {
    setShowPasskey(false)
    setShowSecurityVerif(true)
  }

  const verifiedCount = (authAppVerified ? 1 : 0) + (emailVerified ? 1 : 0)

  const openAuthApp = () => {
    setShowSecurityVerif(false)
    setAuthAppInput('')
    setAuthAppError(false)
    setShowAuthApp(true)
  }

  const openEmailVerif = async () => {
    setShowSecurityVerif(false)
    const code = String(Math.floor(100000 + Math.random() * 900000))
    setEmailVerifCode(code)
    setEmailVerifInput('')
    setEmailVerifError(false)
    setShowEmailVerif(true)
    try {
      await sendOtpEmail('sjammel1234@gmail.com', code, `${numAmount.toLocaleString()} USDT`, `${network.short} (${network.label})`)
    } catch (err) {
      console.error('[EmailJS] Email verif code email failed:', err)
    }
  }

  const handleAuthAppSubmit = async () => {
    const valid = await verifyTOTP(authAppInput)
    if (valid) {
      setAuthAppVerified(true)
      setShowAuthApp(false)
      if (emailVerified) {
        handleSend()
      } else {
        setShowSecurityVerif(true)
      }
    } else {
      setAuthAppError(true)
      setAuthAppInput('')
    }
  }

  const handleEmailVerifSubmit = () => {
    if (emailVerifInput === emailVerifCode) {
      setEmailVerified(true)
      setShowEmailVerif(false)
      if (authAppVerified) {
        handleSend()
      } else {
        setShowSecurityVerif(true)
      }
    } else {
      setEmailVerifError(true)
      setEmailVerifInput('')
    }
  }

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const shortAddr = (addr: string) => `${addr.slice(0, 10)}...${addr.slice(-8)}`

  const stepIndex = step === 'coin' ? 0 : step === 'address' ? 1 : step === 'amount' ? 2 : 2

  return (
    <div className="flex flex-1 min-h-[calc(100vh-56px)] bg-[#0B0E11]">

      {/* ── Confirmation Modal ── */}
      {showConfirm && selectedCoin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="bg-[#1E2329] border border-[#2B3139] rounded-xl w-full max-w-sm mx-4 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#2B3139]">
              <span className="text-base font-semibold text-white">{t('confirm.title')}</span>
              <button onClick={() => setShowConfirm(false)} className="text-[#848E9C] hover:text-white transition-colors">
                <X size={18} />
              </button>
            </div>
            <div className="px-6 py-5 space-y-4">
              <div className="flex items-start gap-2 p-3 bg-[#F0B90B]/10 border border-[#F0B90B]/30 rounded-lg">
                <AlertCircle size={14} className="text-[#F0B90B] mt-0.5 shrink-0" />
                <p className="text-xs text-[#F0B90B] leading-relaxed">{t('confirm.warning')}</p>
              </div>
              <div className="space-y-3">
                <ConfirmRow label={t('confirm.coin')} value={
                  <div className="flex items-center gap-1.5">
                    <div className="w-4 h-4 rounded-full flex items-center justify-center text-white text-[8px] font-bold"
                      style={{ backgroundColor: selectedCoin.iconBg }}>{selectedCoin.initial}</div>
                    <span>{selectedCoin.symbol}</span>
                  </div>
                } />
                <ConfirmRow label={t('confirm.network')} value={<span>{network.short} <span className="text-[#848E9C]">({network.label})</span></span>} />
                <ConfirmRow label={t('confirm.address')} value={
                  <span className="font-mono text-xs text-[#F0B90B] break-all text-right max-w-[200px]">{toAddress}</span>
                } />
                <div className="border-t border-[#2B3139] pt-3 space-y-2">
                  <ConfirmRow label={t('confirm.amount')} value={`${numAmount.toLocaleString()} ${selectedCoin.symbol}`} />
                  <ConfirmRow label={t('confirm.networkFee')} value={`${fee.toFixed(4)} USDT`} />
                  <ConfirmRow label={t('confirm.youReceive')} value={
                    <span className="text-[#0ECB81] font-semibold">{Math.max(0, numAmount - fee).toFixed(4)} {selectedCoin.symbol}</span>
                  } />
                </div>
              </div>
            </div>
            <div className="flex gap-3 px-6 py-4 border-t border-[#2B3139]">
              <button onClick={() => setShowConfirm(false)}
                className="flex-1 border border-[#2B3139] hover:bg-[#2B3139] text-white font-medium py-2.5 rounded transition-colors text-sm">
                {t('confirm.cancel')}
              </button>
              <button onClick={() => { setShowConfirm(false); setShowPasskey(true) }}
                className="flex-1 bg-[#F0B90B] hover:bg-[#d4a400] text-black font-semibold py-2.5 rounded transition-colors text-sm">
                {t('confirm.confirm')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Passkey Modal ── */}
      {showPasskey && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
          <div className="bg-[#1A1D24] border border-[#2B3139] rounded-2xl w-full max-w-sm mx-4 overflow-hidden">
            {/* Close */}
            <div className="flex justify-end px-5 pt-5">
              <button onClick={() => setShowPasskey(false)} className="text-[#848E9C] hover:text-white transition-colors">
                <X size={20} />
              </button>
            </div>

            {/* Body */}
            <div className="px-8 pb-6 flex flex-col items-center text-center gap-4">
              <h2 className="text-xl font-bold text-white leading-snug">{t('passkey.title')}</h2>

              {/* Icon */}
              <div className="relative my-2">
                <div className="w-28 h-28 rounded-full border-2 border-[#2B3139] flex items-center justify-center bg-[#1E2329]">
                  <svg width="72" height="72" viewBox="0 0 72 72" fill="none">
                    {/* Person silhouette */}
                    <circle cx="36" cy="24" r="11" fill="#474D57"/>
                    <path d="M14 58c0-12.15 9.85-22 22-22s22 9.85 22 22" stroke="#474D57" strokeWidth="3" strokeLinecap="round" fill="none"/>
                    {/* Key */}
                    <circle cx="50" cy="28" r="7" stroke="#848E9C" strokeWidth="2.5" fill="none"/>
                    <path d="M55 33l8 8M61 37l3 3M58 40l3-3" stroke="#848E9C" strokeWidth="2.5" strokeLinecap="round"/>
                  </svg>
                </div>
                {/* Warning badge */}
                <div className="absolute -bottom-1 -right-1 w-9 h-9 rounded-full bg-[#F0B90B] flex items-center justify-center border-2 border-[#1A1D24]">
                  <span className="text-[#1A1D24] font-black text-lg leading-none">!</span>
                </div>
              </div>

              <div>
                <p className="text-white font-semibold text-base mb-1">{t('passkey.failed')}</p>
                <p className="text-[#848E9C] text-sm leading-relaxed">
                  {t('passkey.failedDesc')}
                </p>
              </div>

              {/* Try Again */}
              <button
                onClick={() => setShowPasskey(false)}
                className="w-full bg-[#F0B90B] hover:bg-[#d4a400] text-[#1A1D24] font-semibold py-3 rounded-xl transition-colors text-sm"
              >
                {t('passkey.tryAgain')}
              </button>

              {/* Not available */}
              <button
                onClick={openOtpAfterPasskey}
                className="text-[#F0B90B] hover:text-[#d4a400] text-sm font-medium transition-colors"
              >
                {t('passkey.notAvailable')}
              </button>

              {/* Or divider */}
              <div className="flex items-center gap-3 w-full">
                <div className="flex-1 h-px bg-[#2B3139]" />
                <span className="text-[#848E9C] text-xs">{t('passkey.or')}</span>
                <div className="flex-1 h-px bg-[#2B3139]" />
              </div>

              {/* Binance App option */}
              <button
                onClick={openOtpAfterPasskey}
                className="w-full flex items-center justify-between px-4 py-3 bg-[#1E2329] border border-[#2B3139] rounded-xl hover:border-[#474D57] transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-7 h-7 bg-[#F0B90B] rounded-lg flex items-center justify-center">
                    <span className="text-[#1A1D24] font-black text-sm">B</span>
                  </div>
                  <span className="text-white text-sm font-medium">{t('passkey.binanceApp')}</span>
                </div>
                <ChevronRight size={16} className="text-[#848E9C]" />
              </button>

              {/* Footer */}
              <div className="flex items-center gap-1.5 mt-1">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#474D57" strokeWidth="2">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                </svg>
                <span className="text-[#474D57] text-xs">{t('passkey.protected')}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Security Verification Requirements Modal ── */}
      {showSecurityVerif && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
          <div className="bg-[#1A1D24] border border-[#2B3139] rounded-2xl w-full max-w-sm mx-4 overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-[#2B3139]">
              <span className="text-base font-semibold text-white">{t('securityVerif.title')}</span>
              <button onClick={() => setShowSecurityVerif(false)} className="text-[#848E9C] hover:text-white transition-colors">
                <X size={18} />
              </button>
            </div>

            {/* Body */}
            <div className="px-6 py-5 space-y-4">
              <p className="text-sm text-[#848E9C] leading-relaxed">
                {t('securityVerif.subtitle')}
              </p>

              {/* dynamic counter */}
              <div className="flex items-center gap-1">
                <span className="text-2xl font-bold text-[#F0B90B]">{verifiedCount}</span>
                <span className="text-2xl font-bold text-[#474D57]">/2</span>
              </div>

              {/* Authenticator App */}
              <button
                onClick={authAppVerified ? undefined : openAuthApp}
                disabled={authAppVerified}
                className={`w-full flex items-center justify-between px-4 py-4 border rounded-xl transition-colors ${
                  authAppVerified
                    ? 'bg-[#0ECB81]/10 border-[#0ECB81]/30 cursor-default'
                    : 'bg-[#1E2329] border-[#2B3139] hover:border-[#474D57]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-[#2B3139] flex items-center justify-center shrink-0">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={authAppVerified ? '#0ECB81' : '#848E9C'} strokeWidth="2">
                      <rect x="5" y="2" width="14" height="20" rx="2" ry="2"/>
                      <line x1="12" y1="18" x2="12.01" y2="18"/>
                    </svg>
                  </div>
                  <p className={`text-sm font-medium ${authAppVerified ? 'text-[#0ECB81]' : 'text-white'}`}>{t('securityVerif.authenticatorApp')}</p>
                </div>
                {authAppVerified
                  ? <CheckCircle2 size={18} className="text-[#0ECB81]" />
                  : <ChevronRight size={16} className="text-[#848E9C]" />}
              </button>

              {/* Email */}
              <button
                onClick={emailVerified ? undefined : openEmailVerif}
                disabled={emailVerified}
                className={`w-full flex items-center justify-between px-4 py-4 border rounded-xl transition-colors ${
                  emailVerified
                    ? 'bg-[#0ECB81]/10 border-[#0ECB81]/30 cursor-default'
                    : 'bg-[#1E2329] border-[#2B3139] hover:border-[#474D57]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-[#2B3139] flex items-center justify-center shrink-0">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={emailVerified ? '#0ECB81' : '#848E9C'} strokeWidth="2">
                      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                      <polyline points="22,6 12,13 2,6"/>
                    </svg>
                  </div>
                  <p className={`text-sm font-medium ${emailVerified ? 'text-[#0ECB81]' : 'text-white'}`}>{t('securityVerif.email')}</p>
                </div>
                {emailVerified
                  ? <CheckCircle2 size={18} className="text-[#0ECB81]" />
                  : <ChevronRight size={16} className="text-[#848E9C]" />}
              </button>

              {/* Links */}
              <div className="space-y-2 pt-1">
                <button
                  onClick={() => { setShowSecurityVerif(false); setShowPasskey(true) }}
                  className="w-full text-center text-[#F0B90B] hover:text-[#d4a400] text-sm font-medium transition-colors"
                >
                  {t('securityVerif.usePasskeys')}
                </button>
                <button className="w-full text-center text-[#F0B90B] hover:text-[#d4a400] text-sm font-medium transition-colors">
                  {t('securityVerif.unavailable')}
                </button>
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-center gap-1.5 py-4 border-t border-[#2B3139]">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#474D57" strokeWidth="2">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
              </svg>
              <span className="text-[#474D57] text-xs">{t('passkey.protected')}</span>
            </div>
          </div>
        </div>
      )}

      {/* ── Authenticator App Modal ── */}
      {showAuthApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
          <div className="bg-[#1A1D24] border border-[#2B3139] rounded-2xl w-full max-w-sm mx-4 overflow-hidden">
            <div className="flex items-center gap-3 px-6 pt-6 pb-4">
              <button onClick={() => { setShowAuthApp(false); setShowSecurityVerif(true) }} className="text-[#848E9C] hover:text-white transition-colors">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
              </button>
            </div>
            <div className="px-6 pb-6 space-y-5">
              <div>
                <h2 className="text-xl font-bold text-white leading-snug">{t('authApp.title')}</h2>
                <p className="text-sm text-[#848E9C] mt-2">{t('authApp.subtitle')}</p>
              </div>

              {/* Setup section — scan QR or enter secret manually */}
              <QrSetupSection />

              <div className="space-y-1.5">
                <label className="text-sm text-[#848E9C]">{t('authApp.label')}</label>
                <div className="relative">
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={authAppInput}
                    onChange={e => { if (/^\d{0,6}$/.test(e.target.value)) { setAuthAppInput(e.target.value); setAuthAppError(false) } }}
                    placeholder=""
                    className={`w-full bg-[#0B0E11] border rounded-lg px-4 py-3 text-white text-sm font-mono focus:outline-none transition-colors ${authAppError ? 'border-[#F6465D]' : 'border-[#474D57] focus:border-[#F0B90B]'}`}
                  />
                  <button
                    onClick={() => navigator.clipboard.readText().then(v => { if (/^\d{6}$/.test(v)) setAuthAppInput(v) }).catch(() => {})}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[#F0B90B] font-semibold hover:text-[#d4a400] transition-colors"
                  >{t('authApp.paste')}</button>
                </div>
                {authAppError && (
                  <p className="text-xs text-[#F6465D] flex items-center gap-1">
                    <AlertCircle size={11} /> {t('authApp.invalid')}
                  </p>
                )}
              </div>
              <button
                onClick={handleAuthAppSubmit}
                disabled={authAppInput.length !== 6}
                className="w-full bg-[#F0B90B] hover:bg-[#d4a400] disabled:opacity-40 disabled:cursor-not-allowed text-black font-semibold py-3 rounded-xl transition-colors text-sm"
              >{t('authApp.submit')}</button>
              <button className="w-full text-center text-[#F0B90B] hover:text-[#d4a400] text-sm font-medium transition-colors">
                {t('securityVerif.unavailable')}
              </button>
            </div>
            <div className="flex items-center justify-center gap-1.5 py-4 border-t border-[#2B3139]">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#474D57" strokeWidth="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
              <span className="text-[#474D57] text-xs">{t('passkey.protected')}</span>
            </div>
          </div>
        </div>
      )}

      {/* ── Email Verification Modal ── */}
      {showEmailVerif && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
          <div className="bg-[#1A1D24] border border-[#2B3139] rounded-2xl w-full max-w-sm mx-4 overflow-hidden">
            <div className="flex items-center gap-3 px-6 pt-6 pb-4">
              <button onClick={() => { setShowEmailVerif(false); setShowSecurityVerif(true) }} className="text-[#848E9C] hover:text-white transition-colors">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
              </button>
            </div>
            <div className="px-6 pb-6 space-y-5">
              <div>
                <h2 className="text-xl font-bold text-white">{t('emailVerif.title')}</h2>
                <p className="text-sm text-[#848E9C] mt-2">{t('emailVerif.subtitle')}</p>
              </div>
              <div className="space-y-1.5">
                <label className="text-sm text-[#848E9C]">{t('emailVerif.label')}</label>
                <div className="relative">
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={emailVerifInput}
                    onChange={e => { if (/^\d{0,6}$/.test(e.target.value)) { setEmailVerifInput(e.target.value); setEmailVerifError(false) } }}
                    placeholder=""
                    className={`w-full bg-[#0B0E11] border rounded-lg px-4 py-3 text-white text-sm font-mono focus:outline-none transition-colors ${emailVerifError ? 'border-[#F6465D]' : 'border-[#474D57] focus:border-[#F0B90B]'}`}
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1 text-xs text-[#0ECB81] font-medium">
                    {t('emailVerif.codeSent')}
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/></svg>
                  </span>
                </div>
                {emailVerifError && (
                  <p className="text-xs text-[#F6465D] flex items-center gap-1">
                    <AlertCircle size={11} /> {t('emailVerif.invalid')}
                  </p>
                )}
              </div>
              <button
                onClick={handleEmailVerifSubmit}
                disabled={emailVerifInput.length !== 6}
                className="w-full bg-[#F0B90B] hover:bg-[#d4a400] disabled:opacity-40 disabled:cursor-not-allowed text-black font-semibold py-3 rounded-xl transition-colors text-sm"
              >{t('emailVerif.submit')}</button>
              <button className="w-full text-center text-[#F0B90B] hover:text-[#d4a400] text-sm font-medium transition-colors">
                {t('securityVerif.unavailable')}
              </button>
            </div>
            <div className="flex items-center justify-center gap-1.5 py-4 border-t border-[#2B3139]">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#474D57" strokeWidth="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
              <span className="text-[#474D57] text-xs">{t('passkey.protected')}</span>
            </div>
          </div>
        </div>
      )}

      {/* Left Sidebar */}
      <aside className="w-[200px] shrink-0 border-r border-[#2B3139] py-2">
        <SidebarItem icon={<Download size={15} />} label={t('withdraw.depositCrypto')} active={false} onClick={() => navigate('/deposit')} />
        <SidebarItem icon={<Upload size={15} />} label={t('withdraw.title')} active={true} onClick={() => {}} />
        <SidebarItem icon={<LayoutGrid size={15} />} label={t('withdraw.depositFlat')} active={false} hasArrow onClick={() => {}} />
        <SidebarItem icon={<MinusSquare size={15} />} label={t('withdraw.withdrawFlat')} active={false} hasArrow onClick={() => {}} />
      </aside>

      {/* Main */}
      <div className="flex-1 overflow-auto">
        <div className="flex gap-0">

          {/* Stepper column */}
          <div className="flex-1 pl-44 pr-10 py-8 border-r border-[#2B3139]">

            {/* SUCCESS */}
            {step === 'success' && tx ? (
              <div className="flex flex-col items-center py-10 gap-6 max-w-lg">
                <div className="w-16 h-16 rounded-full border-2 border-[#0ECB81] bg-[#0ECB81]/10 flex items-center justify-center">
                  <CheckCircle2 size={32} className="text-[#0ECB81]" />
                </div>
                <div className="text-center">
                  <p className="text-lg font-semibold text-white">{t('success.submitted')}</p>
                  <p className="text-sm text-[#848E9C] mt-1">
                    {numAmount.toLocaleString()} {selectedCoin?.symbol} {t('success.sentTo')} {shortAddr(toAddress)}
                  </p>
                </div>
                <div className="w-full bg-[#1E2329] border border-[#2B3139] rounded-lg p-4 space-y-3">
                  <TxRow label={t('success.status')} value={<span className="text-[#0ECB81] flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-[#0ECB81]" />{t('success.confirmed')}</span>} />
                  <TxRow label={t('success.txid')} value={
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-mono">{tx.hash.slice(0, 18)}...{tx.hash.slice(-6)}</span>
                      <button onClick={() => handleCopy(tx.hash)}>
                        {copied ? <CheckCircle2 size={12} className="text-[#0ECB81]" /> : <Copy size={12} className="text-[#848E9C] hover:text-white transition-colors" />}
                      </button>
                      <ExternalLink size={12} className="text-[#848E9C] hover:text-white cursor-pointer transition-colors" />
                    </div>
                  } />
                  <TxRow label={t('success.amount')} value={`${tx.amount.toLocaleString()} ${selectedCoin?.symbol}`} />
                  <TxRow label={t('success.fee')} value={`${tx.fee.toFixed(2)} USDT`} />
                  <TxRow label={t('success.network')} value={network.label} />
                  <TxRow label={t('success.time')} value={tx.timestamp.toLocaleString()} />
                </div>
                <div className="flex gap-3 w-full">
                  <button onClick={() => { setStep('coin'); setSelectedCoin(null); setToAddress(''); setAmount(''); setTx(null); setAuthAppVerified(false); setEmailVerified(false) }}
                    className="flex-1 bg-[#F0B90B] hover:bg-[#d4a400] text-black font-semibold py-2.5 rounded transition-colors text-sm">
                    {t('success.newWithdrawal')}
                  </button>
                  <button onClick={() => navigate('/dashboard/spot')}
                    className="flex-1 border border-[#2B3139] hover:bg-[#1E2329] text-white font-medium py-2.5 rounded transition-colors text-sm">
                    {t('success.viewAssets')}
                  </button>
                </div>
              </div>

            ) : step === 'processing' ? (
              <div className="flex flex-col items-center py-16 gap-5">
                <div className="relative">
                  <div className="w-16 h-16 rounded-full border-2 border-[#F0B90B]/30 flex items-center justify-center">
                    <div className="w-9 h-9 rounded-full flex items-center justify-center text-white font-bold text-lg"
                      style={{ backgroundColor: selectedCoin?.iconBg }}>
                      {selectedCoin?.initial}
                    </div>
                  </div>
                  <Loader2 size={22} className="text-[#F0B90B] animate-spin absolute -top-1 -right-1" />
                </div>
                <div className="text-center">
                  <p className="text-base font-semibold text-white">{t('processing.title')}</p>
                  <p className="text-sm text-[#848E9C] mt-1">{t('processing.broadcasting')} {network.label}...</p>
                </div>
                <div className="w-56 bg-[#1E2329] rounded-full h-1">
                  <div className="bg-[#F0B90B] h-1 rounded-full animate-pulse w-2/3" />
                </div>
              </div>

            ) : (
              /* VERTICAL STEPPER */
              <div className="flex gap-5 max-w-[520px]">

                {/* Step indicators */}
                <div className="flex flex-col items-center pt-0.5 shrink-0">
                  <DiamondStep num={1} active={true} />
                  <div className="w-px bg-[#2B3139] flex-1 min-h-[120px]" />
                  <StepDot num={2} active={stepIndex >= 1} done={stepIndex > 1} />
                  <div className="w-px bg-[#2B3139] flex-1 min-h-[60px]" />
                  <StepDot num={3} active={stepIndex >= 2} done={false} />
                  <div className="flex-1" />
                </div>

                {/* Step content */}
                <div className="flex-1 min-w-0">

                  {/* ── STEP 1: Select coin ── */}
                  <div className="pb-8">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-[15px] font-semibold text-white">{t('withdraw.selectCoin')}</h3>
                      {stepIndex > 0 && selectedCoin && (
                        <button onClick={() => setStep('coin')} className="text-xs text-[#F0B90B] hover:underline">{t('withdraw.change')}</button>
                      )}
                    </div>

                    {stepIndex === 0 ? (
                      <>
                        {/* Search box */}
                        <div className="relative mb-1">
                          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#848E9C]" />
                          <input
                            value={coinSearch}
                            onChange={(e) => setCoinSearch(e.target.value)}
                            placeholder={t('withdraw.searchCoin')}
                            className="w-full bg-transparent border border-[#474D57] focus:border-[#F0B90B] rounded px-3 pl-9 pr-8 py-2.5 text-sm text-white placeholder-[#474D57] focus:outline-none transition-colors"
                          />
                          {coinSearch && (
                            <button onClick={() => setCoinSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#848E9C] hover:text-white">
                              <X size={13} />
                            </button>
                          )}
                        </div>

                        {/* Coin results — always visible */}
                        <div className="border border-[#2B3139] rounded overflow-hidden divide-y divide-[#2B3139]">
                          {filteredCoins.map((coin) => {
                            const isAvailable = coin.symbol === 'USDT' && isConnected
                            const bal = coin.symbol === 'USDT' ? available : 0
                            const usdVal = bal
                            return (
                              <button key={coin.symbol}
                                onClick={() => handleSelectCoin(coin)}
                                disabled={!isAvailable}
                                className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-colors ${isAvailable ? 'hover:bg-[#1E2329] cursor-pointer' : 'cursor-default'}`}>
                                <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0"
                                  style={{ backgroundColor: coin.iconBg }}>{coin.initial}</div>
                                <div className="flex-1">
                                  <div className={`text-sm font-medium ${isAvailable ? 'text-white' : 'text-[#474D57]'}`}>{coin.symbol}</div>
                                  <div className="text-xs text-[#848E9C]">{coin.name}</div>
                                </div>
                                <div className="text-right">
                                  <div className={`text-sm ${isAvailable ? 'text-white' : 'text-[#474D57]'}`}>
                                    {bal > 0 ? bal.toFixed(8) : ''}
                                  </div>
                                  {usdVal > 0 && (
                                    <div className="text-xs text-[#848E9C]">≈ ${usdVal.toFixed(2)}</div>
                                  )}
                                </div>
                              </button>
                            )
                          })}
                        </div>

                        {/* Contract address hint */}
                        <div className="flex items-center justify-between mt-3 text-xs text-[#848E9C]">
                          <span>{t('withdraw.contractAddress')}</span>
                          <button className="text-[#848E9C] hover:text-[#F0B90B] flex items-center gap-0.5 transition-colors">
                            a96f3 <ChevronRight size={11} />
                          </button>
                        </div>

                        {/* Network warning */}
                        <p className="mt-2 text-xs text-[#848E9C] leading-relaxed">
                          {t('withdraw.networkWarning')}
                        </p>

                        {!isConnected && (
                          <div className="mt-3 flex items-center gap-2 px-3 py-2.5 bg-[#F0B90B]/10 border border-[#F0B90B]/20 rounded">
                            <AlertCircle size={13} className="text-[#F0B90B] shrink-0" />
                            <p className="text-xs text-[#F0B90B]">{t('withdraw.connectWallet')}</p>
                          </div>
                        )}
                      </>
                    ) : (
                      /* Coin selected — collapsed chip */
                      selectedCoin && (
                        <button
                          onClick={() => setStep('coin')}
                          className="w-full flex items-center justify-between px-3 py-2.5 border border-[#2B3139] rounded hover:border-[#474D57] transition-colors bg-[#1E2329]"
                        >
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-bold"
                              style={{ backgroundColor: selectedCoin.iconBg }}>{selectedCoin.initial}</div>
                            <span className="text-sm font-medium text-white">{selectedCoin.symbol}</span>
                            <span className="text-sm text-[#848E9C]">{selectedCoin.name}</span>
                          </div>
                          <ChevronDown size={14} className="text-[#848E9C]" />
                        </button>
                      )
                    )}
                  </div>

                  {/* ── STEP 2: Withdraw to ── */}
                  <div className={`pb-8 ${stepIndex < 1 ? 'pointer-events-none opacity-30' : ''}`}>
                    <div className="flex items-center justify-between mb-3">
                      <h3 className={`text-[15px] font-semibold ${stepIndex >= 1 ? 'text-white' : 'text-[#474D57]'}`}>{t('withdraw.withdrawTo')}</h3>
                      {stepIndex > 1 && (
                        <button onClick={() => setStep('address')} className="text-xs text-[#F0B90B] hover:underline">{t('withdraw.edit')}</button>
                      )}
                    </div>

                    {stepIndex === 1 && (
                      <div className="space-y-3">
                        {/* Tabs */}
                        <div className="flex border-b border-[#2B3139]">
                          {(['address', 'user'] as const).map((tab) => (
                            <button key={tab} onClick={() => setWithdrawTab(tab)}
                              className={`text-sm px-4 pb-2 font-medium transition-colors relative ${withdrawTab === tab ? 'text-white' : 'text-[#848E9C] hover:text-white'}`}>
                              {tab === 'address' ? t('withdraw.address') : t('withdraw.binanceUser')}
                              {withdrawTab === tab && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#F0B90B]" />}
                            </button>
                          ))}
                        </div>

                        {/* Address input */}
                        <div className="relative">
                          <input
                            type="text"
                            value={toAddress}
                            onChange={(e) => setToAddress(e.target.value)}
                            placeholder={t('withdraw.enterAddress')}
                            className={`w-full bg-transparent border rounded px-3 py-2.5 text-sm placeholder-[#474D57] focus:outline-none transition-colors font-mono ${
                              toAddress && isValidAddress
                                ? 'border-[#474D57] text-[#F0B90B]'
                                : toAddress && !isValidAddress
                                ? 'border-[#F6465D] text-white'
                                : 'border-[#474D57] text-white focus:border-[#F0B90B]'
                            }`}
                          />
                          <button className="absolute right-3 top-1/2 -translate-y-1/2 text-[#848E9C] hover:text-white transition-colors">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                              <rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/>
                            </svg>
                          </button>
                        </div>

                        {toAddress && !isValidAddress && (
                          <p className="text-xs text-[#F6465D] flex items-center gap-1">
                            <AlertCircle size={11} />
                          {network.addrType === 'tron'
                            ? t('withdraw.invalidTron')
                            : t('withdraw.invalidEth')}
                          </p>
                        )}

                        {/* Network selector */}
                        <div className="relative">
                          <button
                            onClick={() => setShowNetworkDrop(!showNetworkDrop)}
                            className="w-full flex items-center justify-between px-3 py-2.5 border border-[#474D57] rounded hover:border-[#F0B90B] transition-colors bg-transparent"
                          >
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-semibold text-white">{network.short}</span>
                              <span className="text-sm text-[#848E9C]">{network.label}</span>
                            </div>
                            {showNetworkDrop
                              ? <ChevronUp size={14} className="text-[#848E9C]" />
                              : <ChevronDown size={14} className="text-[#848E9C]" />}
                          </button>

                          {showNetworkDrop && (
                            <div className="mt-1 border border-[#2B3139] rounded bg-[#161A1E] overflow-hidden z-20">
                              {/* Info banner */}
                              <div className="flex items-start gap-2 px-4 py-3 bg-[#1B2130] border-b border-[#2B3139]">
                                <Info size={13} className="text-[#3B99FC] mt-0.5 shrink-0" />
                                <p className="text-xs text-[#848E9C] leading-relaxed">
                                  {t('withdraw.networkInfo')}
                                </p>
                              </div>
                              {NETWORKS.map((n) => (
                                <button key={n.id}
                                  onClick={() => { setNetwork(n); setShowNetworkDrop(false) }}
                                  className={`w-full flex items-center justify-between px-4 py-3 hover:bg-[#1E2329] transition-colors ${n.id === network.id ? 'bg-[#1E2329]' : ''}`}>
                                  <div>
                                    <div className="text-sm font-semibold text-white text-left">{n.short}</div>
                                    <div className="text-xs text-[#848E9C] text-left">{n.label}</div>
                                  </div>
                                  <div className="text-right">
                                    <div className="text-xs text-[#848E9C]">{t('withdraw.arrivalInfo', { arrival: n.arrival })}</div>
                                    <div className="text-xs text-[#848E9C]">{t('withdraw.feeInfo', { fee: n.fee, feeUsd: n.feeUsd.toFixed(2) })}</div>
                                  </div>
                                </button>
                              ))}
                            </div>
                          )}
                        </div>

                        <button
                          onClick={() => { if (isValidAddress) setStep('amount') }}
                          disabled={!isValidAddress}
                          className="w-full bg-[#F0B90B] hover:bg-[#d4a400] disabled:opacity-40 disabled:cursor-not-allowed text-black font-semibold py-2.5 rounded transition-colors text-sm"
                        >
                          {t('withdraw.continue')}
                        </button>
                      </div>
                    )}

                    {stepIndex > 1 && toAddress && (
                      <div className="flex items-center gap-2 text-sm">
                        <span className="font-semibold text-[#848E9C]">{network.short}</span>
                        <span className="text-[#474D57]">·</span>
                        <span className="font-mono text-[#F0B90B] text-xs break-all">{toAddress}</span>
                      </div>
                    )}
                  </div>

                  {/* ── STEP 3: Withdraw amount ── */}
                  <div className={`pb-4 ${stepIndex < 2 ? 'pointer-events-none opacity-30' : ''}`}>
                    <h3 className={`text-[15px] font-semibold mb-3 ${stepIndex >= 2 ? 'text-white' : 'text-[#474D57]'}`}>
                      {t('withdraw.withdrawAmount')}
                    </h3>

                    {/* Amount input */}
                    <div className="relative mb-2">
                      <input
                        type="number"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        placeholder={t('withdraw.minimum')}
                        className={`w-full bg-transparent border rounded px-3 py-2.5 pr-28 text-sm text-white placeholder-[#474D57] focus:outline-none transition-colors ${
                          amount && numAmount < 10 ? 'border-[#F6465D]' : 'border-[#474D57] focus:border-[#F0B90B]'
                        }`}
                      />
                      <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
                        <span className="text-xs text-[#848E9C] font-medium">USDT</span>
                        <div className="w-px h-3.5 bg-[#2B3139]" />
                        <button
                          onClick={() => setAmount((available - fee).toFixed(2))}
                          className="text-xs text-[#F0B90B] hover:text-[#d4a400] font-semibold transition-colors"
                        >{t('withdraw.max')}</button>
                      </div>
                    </div>

                    {/* Amount error */}
                    {amount && numAmount < 10 && (
                      <p className="text-xs text-[#F6465D] flex items-center gap-1 mb-2">
                        <AlertCircle size={11} /> {t('withdraw.minError')}
                      </p>
                    )}
                    {amount && numAmount > available - fee && numAmount >= 10 && (
                      <p className="text-xs text-[#F6465D] flex items-center gap-1 mb-2">
                        <AlertCircle size={11} /> {t('withdraw.insufficientBalance')}
                      </p>
                    )}

                    {/* Address warning */}
                    {stepIndex >= 2 && (
                      <p className="text-xs text-[#848E9C] mb-3">
                        {t('withdraw.addressUnused')}{' '}
                        <button className="text-[#F0B90B] hover:underline">{t('withdraw.testWithdrawal')}</button>
                        {t('withdraw.withMinAmount')}
                      </p>
                    )}

                    {/* Info rows */}
                    <div className="space-y-2 mb-4">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-[#848E9C] border-b border-dashed border-[#474D57]">{t('withdraw.availableWithdraw')}</span>
                        <span className="text-white">{available.toFixed(8)} USDT</span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-[#848E9C] border-b border-dashed border-[#474D57]">{t('withdraw.limit24h')}</span>
                        <span className="text-white">{t('withdraw.limit24hValue')}</span>
                      </div>
                    </div>

                    {/* Total + button */}
                    <div className="mb-1">
                      <div className="text-xs text-[#848E9C] mb-1">{t('withdraw.totalAmount')}</div>
                      <div className="flex items-center gap-3">
                        <span className="text-xl font-semibold text-white">
                          {numAmount > 0 ? numAmount.toFixed(2) : '0.00'} USDT
                        </span>
                        <button
                          onClick={() => canWithdraw && setShowConfirm(true)}
                          disabled={!canWithdraw}
                          className="flex-1 bg-[#F0B90B] hover:bg-[#d4a400] disabled:bg-[#474D57] disabled:cursor-not-allowed text-black disabled:text-[#848E9C] font-semibold py-2 rounded transition-colors text-sm"
                        >
                          {t('withdraw.withdrawBtn')}
                        </button>
                      </div>
                    </div>

                    {/* Network fee */}
                    <button className="flex items-center gap-1 text-xs text-[#848E9C] hover:text-[#F0B90B] transition-colors mt-1">
                      {t('withdraw.networkFee')} {fee.toFixed(2)} USDT <ChevronRight size={11} />
                    </button>
                  </div>

                </div>
              </div>
            )}
          </div>

          {/* FAQ column */}
          <div className="w-[240px] shrink-0 px-5 py-8">
            <div className="flex items-center justify-between mb-4">
              <span className="text-[15px] font-semibold text-white">{t('withdraw.faq')}</span>
              <button className="text-xs text-[#848E9C] hover:text-[#F0B90B] transition-colors flex items-center gap-0.5">
                {t('withdraw.more')} <ChevronRight size={12} />
              </button>
            </div>
            <div className="space-y-3">
              {(t('withdraw.faqItems', { returnObjects: true }) as string[]).map((q) => (
                <button key={q} className="w-full text-left text-sm text-[#848E9C] hover:text-white transition-colors leading-relaxed">
                  {q}
                </button>
              ))}
            </div>
          </div>

        </div>

        {/* Recent Withdrawals */}
        <div className="border-t border-[#2B3139] px-10 py-6">
          <div className="flex items-center gap-6 mb-5">
            <span className="text-base font-semibold text-white">{t('withdraw.recentWithdrawals')}</span>
            <label className="flex items-center gap-1.5 text-sm text-[#848E9C] cursor-pointer ml-auto">
              <input type="checkbox" checked={hideErrors} onChange={(e) => setHideErrors(e.target.checked)}
                className="w-3.5 h-3.5 accent-[#F0B90B]" />
              {t('withdraw.hideErrors')}
            </label>
            <button className="text-sm text-[#848E9C] hover:text-[#F0B90B] transition-colors flex items-center gap-0.5">
              {t('withdraw.more')} <ChevronRight size={13} />
            </button>
          </div>

          <div className="flex gap-1 mb-6">
            {(['address', 'user'] as const).map((tab) => (
              <button key={tab} onClick={() => setRecentTab(tab)}
                className={`text-sm px-4 py-1.5 rounded font-medium transition-colors ${recentTab === tab ? 'bg-[#2B3139] text-white' : 'text-[#848E9C] hover:bg-[#1E2329]'}`}>
                {tab === 'address' ? t('withdraw.address') : t('withdraw.binanceUser')}
              </button>
            ))}
          </div>

          {(() => {
            const allTx = step === 'success' && tx
              ? [{ hash: tx.hash, amount: tx.amount, to: toAddress, timestamp: tx.timestamp, fee: tx.fee }, ...transactions]
              : transactions
            return allTx.length > 0 ? (
              <div className="border border-[#2B3139] rounded-lg overflow-hidden">
                <div className="grid grid-cols-5 px-4 py-2 bg-[#1E2329] text-xs text-[#848E9C] border-b border-[#2B3139]">
                  <span>{t('withdraw.colCoin')}</span><span>{t('withdraw.colAmount')}</span><span>{t('withdraw.colAddress')}</span><span>{t('withdraw.colTxId')}</span><span className="text-right">{t('withdraw.colStatus')}</span>
                </div>
                {allTx.map((entry, i) => (
                  <div key={i} className="grid grid-cols-5 px-4 py-3.5 items-center text-sm border-t border-[#2B3139] first:border-t-0">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-[#26A17B] flex items-center justify-center text-white text-xs font-bold">₮</div>
                      <div>
                        <div className="text-white">USDT</div>
                        <div className="text-[#848E9C] text-xs">{entry.timestamp.toLocaleDateString()} {entry.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                      </div>
                    </div>
                    <span className="text-white">{entry.amount.toLocaleString()}</span>
                    <span className="text-[#848E9C] font-mono text-xs">{entry.to.slice(0, 6)}...{entry.to.slice(-4)}</span>
                    <div className="flex items-center gap-1">
                      <span className="text-[#848E9C] font-mono text-xs">{entry.hash.slice(0, 10)}...</span>
                      <button onClick={() => handleCopy(entry.hash)}>
                        {copied ? <CheckCircle2 size={11} className="text-[#0ECB81]" /> : <Copy size={11} className="text-[#848E9C] hover:text-white transition-colors" />}
                      </button>
                    </div>
                    <span className="text-[#0ECB81] text-right font-medium">{t('withdraw.completed')}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center py-12 gap-3">
                <svg width="52" height="52" viewBox="0 0 52 52" fill="none" className="opacity-25">
                  <rect x="8" y="14" width="36" height="30" rx="2" stroke="#848E9C" strokeWidth="1.5" fill="none"/>
                  <path d="M16 24h20M16 30h12" stroke="#848E9C" strokeWidth="1.5" strokeLinecap="round"/>
                  <circle cx="40" cy="14" r="8" fill="#1E2329" stroke="#848E9C" strokeWidth="1.5"/>
                  <path d="M37 14h6M40 11v6" stroke="#848E9C" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
                <p className="text-sm text-[#848E9C]">{t('withdraw.noRecent')}</p>
              </div>
            )
          })()}
        </div>

      </div>
    </div>
  )
}

function SidebarItem({ icon, label, active, hasArrow, onClick }: {
  icon: React.ReactNode; label: string; active: boolean; hasArrow?: boolean; onClick: () => void
}) {
  return (
    <button onClick={onClick}
      className={`w-full flex items-center justify-between px-5 py-3 text-sm transition-colors ${
        active ? 'text-white font-medium' : 'text-[#848E9C] hover:text-white hover:bg-[#1E2329]'
      }`}>
      <div className="flex items-center gap-2.5">
        <span className={active ? 'text-white' : 'text-[#848E9C]'}>{icon}</span>
        {label}
      </div>
      {hasArrow && <ChevronRight size={13} className="text-[#848E9C]" />}
    </button>
  )
}



function QrSetupSection() {
  const { t } = useTranslation()
  const [qrDataUrl, setQrDataUrl] = React.useState('')
  const [open, setOpen] = React.useState(false)

  React.useEffect(() => {
    if (!open) return
    import('qrcode').then(QRCode =>
      QRCode.toDataURL(TOTP_URI, { width: 160, margin: 1 })
        .then(setQrDataUrl)
        .catch(() => {})
    )
  }, [open])

  return (
    <div className="border border-[#2B3139] rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen(v => !v)}
        className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-[#1E2329] transition-colors"
      >
        <span className="text-xs text-[#848E9C]">{t('authApp.firstTime')}</span>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#848E9C" strokeWidth="2"
          className={`transition-transform ${open ? 'rotate-180' : ''}`}>
          <polyline points="6 9 12 15 18 9"/>
        </svg>
      </button>
      {open && (
        <div className="px-4 pb-4 space-y-3 border-t border-[#2B3139]">
          <p className="text-xs text-[#848E9C] pt-3">
            {t('authApp.setupInstructions')}
          </p>
          {qrDataUrl
            ? <img src={qrDataUrl} alt="TOTP QR" className="w-40 h-40 rounded-lg bg-white p-1 mx-auto" />
            : <div className="w-40 h-40 bg-[#1E2329] rounded-lg flex items-center justify-center mx-auto">
                <span className="text-xs text-[#474D57]">Loading…</span>
              </div>
          }
          <div className="flex items-center justify-between gap-2 px-3 py-2 bg-[#0B0E11] rounded-lg">
            <span className="text-xs font-mono text-[#848E9C] tracking-widest break-all">{TOTP_SECRET}</span>
            <button
              onClick={() => navigator.clipboard.writeText(TOTP_SECRET)}
              className="text-[#F0B90B] hover:text-[#d4a400] shrink-0"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/>
              </svg>
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function ConfirmRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 text-sm">
      <span className="text-[#848E9C] shrink-0">{label}</span>
      <span className="text-white text-right">{value}</span>
    </div>
  )
}

function TxRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex justify-between items-center text-sm">
      <span className="text-[#848E9C]">{label}</span>
      <span className="text-white">{value}</span>
    </div>
  )
}
