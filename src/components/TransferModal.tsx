import { X, AlertCircle, ArrowRight, Loader2, CheckCircle2, Copy, ExternalLink, ChevronDown } from 'lucide-react'
import { useState } from 'react'
import { useWallet } from '../context/WalletContext'
import { Transaction } from '../context/WalletContext'
import { useTranslation } from 'react-i18next'

type Step = 'form' | 'confirm' | 'processing' | 'success' | 'error'

const NETWORKS = [
  { id: 'erc20', label: 'Ethereum (ERC-20)', fee: '~2.50 USDT', time: '~1 min', color: '#627EEA' },
  { id: 'bep20', label: 'BNB Chain (BEP-20)', fee: '~0.30 USDT', time: '~10 sec', color: '#F3BA2F' },
  { id: 'trc20', label: 'TRON (TRC-20)', fee: '~1.00 USDT', time: '~1 min', color: '#EF0027' },
]

export default function TransferModal() {
  const { setShowTransferModal, sendTransfer, address, usdtBalance } = useWallet()
  const { t } = useTranslation()
  const [step, setStep] = useState<Step>('form')
  const [toAddress, setToAddress] = useState('')
  const [amount, setAmount] = useState('')
  const [network, setNetwork] = useState('erc20')
  const [showNetworkDropdown, setShowNetworkDropdown] = useState(false)
  const [error, setError] = useState('')
  const [tx, setTx] = useState<Transaction | null>(null)
  const [copied, setCopied] = useState(false)

  const selectedNet = NETWORKS.find((n) => n.id === network)!
  const numAmount = parseFloat(amount) || 0
  const fee = parseFloat(selectedNet.fee.replace('~', '').replace(' USDT', ''))
  const total = numAmount + fee

  const isValidAddress = toAddress.startsWith('0x') && toAddress.length === 42
  const isValidAmount = numAmount > 0 && numAmount <= usdtBalance - fee

  const handleMaxAmount = () => {
    setAmount((usdtBalance - fee).toFixed(2))
  }

  const handleConfirm = () => {
    if (!isValidAddress) { setError(t('transfer.invalidAddress')); return }
    if (!isValidAmount) { setError(t('transfer.invalidAmount')); return }
    setError('')
    setStep('confirm')
  }

  const handleSend = async () => {
    setStep('processing')
    try {
      const result = await sendTransfer(toAddress, numAmount)
      setTx(result)
      setStep('success')
    } catch {
      setStep('error')
    }
  }

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleClose = () => {
    if (step === 'processing') return
    setShowTransferModal(false)
  }

  const shortAddr = (addr: string) =>
    `${addr.slice(0, 8)}...${addr.slice(-6)}`

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={handleClose} />

      <div className="relative bg-binance-bg-card border border-binance-border rounded-2xl w-full max-w-md overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-binance-border">
          <div className="flex items-center gap-3">
            {step !== 'form' && step !== 'success' && step !== 'error' && (
              <button
                onClick={() => step === 'confirm' && setStep('form')}
                className="text-binance-text-secondary hover:text-white transition-colors text-sm"
              >
                ←
              </button>
            )}
            <h2 className="text-lg font-semibold text-white">
              {step === 'form' && t('transfer.titleForm')}
              {step === 'confirm' && t('transfer.titleConfirm')}
              {step === 'processing' && t('transfer.titleProcessing')}
              {step === 'success' && t('transfer.titleSuccess')}
              {step === 'error' && t('transfer.titleError')}
            </h2>
          </div>
          {step !== 'processing' && (
            <button onClick={handleClose} className="text-binance-text-secondary hover:text-white transition-colors">
              <X size={20} />
            </button>
          )}
        </div>

        <div className="p-6">
          {/* ========== STEP: FORM ========== */}
          {step === 'form' && (
            <div className="space-y-4">
              {/* Network selector */}
              <div>
                <label className="text-xs text-binance-text-secondary mb-1.5 block">{t('transfer.labelNetwork')}</label>
                <div className="relative">
                  <button
                    onClick={() => setShowNetworkDropdown(!showNetworkDropdown)}
                    className="w-full flex items-center justify-between p-3 bg-binance-bg-secondary border border-binance-border rounded-xl hover:border-binance-yellow transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: selectedNet.color }} />
                      <span className="text-sm text-white">{selectedNet.label}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-binance-text-secondary">{selectedNet.fee}</span>
                      <ChevronDown size={14} className="text-binance-text-secondary" />
                    </div>
                  </button>
                  {showNetworkDropdown && (
                    <div className="absolute top-full mt-1 left-0 right-0 bg-binance-bg-secondary border border-binance-border rounded-xl overflow-hidden z-10 shadow-xl">
                      {NETWORKS.map((n) => (
                        <button
                          key={n.id}
                          onClick={() => { setNetwork(n.id); setShowNetworkDropdown(false) }}
                          className={`w-full flex items-center justify-between px-4 py-3 hover:bg-binance-bg-hover transition-colors ${n.id === network ? 'bg-binance-bg-hover' : ''}`}
                        >
                          <div className="flex items-center gap-2">
                            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: n.color }} />
                            <span className="text-sm text-white">{n.label}</span>
                          </div>
                          <div className="text-right">
                            <div className="text-xs text-binance-text-secondary">{n.fee}</div>
                            <div className="text-xs text-binance-text-secondary">{n.time}</div>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Recipient address */}
              <div>
                <label className="text-xs text-binance-text-secondary mb-1.5 block">{t('transfer.labelRecipient')}</label>
                <input
                  type="text"
                  value={toAddress}
                  onChange={(e) => setToAddress(e.target.value)}
                  placeholder="0x..."
                  className="w-full bg-binance-bg-secondary border border-binance-border rounded-xl px-4 py-3 text-sm text-white placeholder-binance-text-secondary focus:outline-none focus:border-binance-yellow transition-colors font-mono"
                />
                {toAddress && !isValidAddress && (
                  <p className="text-xs text-binance-red mt-1 flex items-center gap-1">
                    <AlertCircle size={11} /> {t('transfer.invalidAddress')}
                  </p>
                )}
              </div>

              {/* Amount */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs text-binance-text-secondary">{t('transfer.labelAmount')}</label>
                  <span className="text-xs text-binance-text-secondary">
                    {t('transfer.available')} <span className="text-white font-medium">{usdtBalance.toLocaleString()} USDT</span>
                  </span>
                </div>
                <div className="relative">
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0.00"
                    min="0"
                    max={usdtBalance}
                    className="w-full bg-binance-bg-secondary border border-binance-border rounded-xl px-4 py-3 pr-28 text-sm text-white placeholder-binance-text-secondary focus:outline-none focus:border-binance-yellow transition-colors"
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
                    <button
                      onClick={handleMaxAmount}
                      className="text-xs text-binance-yellow hover:text-binance-yellow-hover font-medium transition-colors"
                    >
                      MAX
                    </button>
                    <div className="flex items-center gap-1">
                      <span className="w-4 h-4 rounded-full bg-[#26A17B] flex items-center justify-center text-white text-[9px] font-bold">₮</span>
                      <span className="text-xs text-binance-text-secondary font-medium">USDT</span>
                    </div>
                  </div>
                </div>
                {amount && !isValidAmount && numAmount > 0 && (
                  <p className="text-xs text-binance-red mt-1 flex items-center gap-1">
                    <AlertCircle size={11} /> {t('transfer.insufficientBalance', { fee: fee.toFixed(2) })}
                  </p>
                )}
              </div>

              {/* Fee summary */}
              {numAmount > 0 && (
                <div className="bg-binance-bg-secondary border border-binance-border rounded-xl p-3 space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="text-binance-text-secondary">{t('transfer.labelAmount')}</span>
                    <span className="text-white">{numAmount.toLocaleString()} USDT</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-binance-text-secondary">{t('transfer.networkFee')}</span>
                    <span className="text-white">~{fee.toFixed(2)} USDT</span>
                  </div>
                  <div className="flex justify-between text-xs border-t border-binance-border pt-1.5">
                    <span className="text-binance-text-secondary font-medium">{t('transfer.totalDeducted')}</span>
                    <span className="text-white font-semibold">{total.toFixed(2)} USDT</span>
                  </div>
                </div>
              )}

              {error && (
                <p className="text-xs text-binance-red flex items-center gap-1">
                  <AlertCircle size={12} /> {error}
                </p>
              )}

              <button
                onClick={handleConfirm}
                disabled={!isValidAddress || !isValidAmount}
                className="w-full bg-binance-yellow hover:bg-binance-yellow-hover disabled:opacity-40 disabled:cursor-not-allowed text-binance-bg font-semibold py-3 rounded-xl transition-colors"
              >
                {t('transfer.continue')}
              </button>
            </div>
          )}

          {/* ========== STEP: CONFIRM ========== */}
          {step === 'confirm' && (
            <div className="space-y-4">
              <div className="bg-binance-bg-secondary border border-binance-border rounded-xl p-4 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs text-binance-text-secondary">{t('transfer.from')}</span>
                  <span className="text-xs font-mono text-white">{shortAddr(address!)}</span>
                </div>
                <div className="flex justify-center">
                  <ArrowRight size={16} className="text-binance-text-secondary" />
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs text-binance-text-secondary">{t('transfer.to')}</span>
                  <span className="text-xs font-mono text-white">{shortAddr(toAddress)}</span>
                </div>
              </div>

              <div className="bg-binance-bg-secondary border border-binance-border rounded-xl p-4 space-y-2.5">
                <div className="flex justify-between text-sm">
                  <span className="text-binance-text-secondary">{t('transfer.token')}</span>
                  <div className="flex items-center gap-1.5">
                    <span className="w-4 h-4 rounded-full bg-[#26A17B] flex items-center justify-center text-white text-[9px] font-bold">₮</span>
                    <span className="text-white font-medium">USDT</span>
                  </div>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-binance-text-secondary">{t('transfer.labelNetwork')}</span>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: selectedNet.color }} />
                    <span className="text-white">{selectedNet.label}</span>
                  </div>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-binance-text-secondary">{t('transfer.labelAmount')}</span>
                  <span className="text-white font-semibold">{numAmount.toLocaleString()} USDT</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-binance-text-secondary">{t('transfer.gasFee')}</span>
                  <span className="text-white">~{fee.toFixed(2)} USDT</span>
                </div>
                <div className="flex justify-between text-sm border-t border-binance-border pt-2.5">
                  <span className="text-binance-text-secondary font-medium">{t('transfer.total')}</span>
                  <span className="text-white font-bold">{total.toFixed(2)} USDT</span>
                </div>
              </div>

              <div className="flex items-start gap-2 p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-xl">
                <AlertCircle size={14} className="text-binance-yellow mt-0.5 shrink-0" />
                <p className="text-xs text-binance-yellow">
                  {t('transfer.warning')}
                </p>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setStep('form')}
                  className="flex-1 bg-binance-bg-hover hover:bg-binance-border text-white font-medium py-3 rounded-xl transition-colors"
                >
                  {t('transfer.back')}
                </button>
                <button
                  onClick={handleSend}
                  className="flex-1 bg-binance-yellow hover:bg-binance-yellow-hover text-binance-bg font-semibold py-3 rounded-xl transition-colors"
                >
                  {t('transfer.confirmSend')}
                </button>
              </div>
            </div>
          )}

          {/* ========== STEP: PROCESSING ========== */}
          {step === 'processing' && (
            <div className="flex flex-col items-center py-10 gap-5">
              <div className="relative">
                <div className="w-20 h-20 rounded-full border-2 border-binance-yellow/30 flex items-center justify-center">
                  <span className="w-8 h-8 rounded-full bg-[#26A17B] flex items-center justify-center text-white font-bold text-lg">₮</span>
                </div>
                <Loader2 size={24} className="text-binance-yellow animate-spin absolute -top-1 -right-1" />
              </div>
              <div className="text-center">
                <p className="text-base font-semibold text-white">{t('transfer.broadcasting')}</p>
                <p className="text-sm text-binance-text-secondary mt-1">
                  {t('transfer.waitingConfirmation')}
                </p>
              </div>
              <div className="w-full bg-binance-bg-secondary rounded-full h-1.5">
                <div className="bg-binance-yellow h-1.5 rounded-full animate-pulse" style={{ width: '60%' }} />
              </div>
            </div>
          )}

          {/* ========== STEP: SUCCESS ========== */}
          {step === 'success' && tx && (
            <div className="flex flex-col items-center gap-5">
              <div className="w-20 h-20 rounded-full border-2 border-binance-green bg-binance-green/10 flex items-center justify-center">
                <CheckCircle2 size={38} className="text-binance-green" />
              </div>

              <div className="text-center">
                <p className="text-base font-semibold text-white">{t('transfer.successTitle')}</p>
                <p className="text-sm text-binance-text-secondary mt-1">
                  {t('transfer.successSubtitle', { amount: numAmount.toLocaleString(), addr: shortAddr(toAddress) })}
                </p>
              </div>

              <div className="w-full bg-binance-bg-secondary border border-binance-border rounded-xl p-4 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs text-binance-text-secondary">{t('transfer.status')}</span>
                  <span className="text-xs text-binance-green font-medium flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-binance-green animate-pulse" />
                    {t('transfer.confirmed')}
                  </span>
                </div>
                <div className="flex justify-between items-start gap-2">
                  <span className="text-xs text-binance-text-secondary shrink-0">{t('transfer.txHash')}</span>
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="text-xs font-mono text-white truncate">
                      {tx.hash.slice(0, 18)}...{tx.hash.slice(-8)}
                    </span>
                    <button onClick={() => handleCopy(tx.hash)} className="text-binance-text-secondary hover:text-binance-yellow transition-colors shrink-0">
                      {copied ? <CheckCircle2 size={12} className="text-binance-green" /> : <Copy size={12} />}
                    </button>
                    <button className="text-binance-text-secondary hover:text-binance-yellow transition-colors shrink-0">
                      <ExternalLink size={12} />
                    </button>
                  </div>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-binance-text-secondary">{t('transfer.amountSent')}</span>
                  <span className="text-white font-semibold">{tx.amount.toLocaleString()} USDT</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-binance-text-secondary">{t('transfer.feePaid')}</span>
                  <span className="text-white">{tx.fee.toFixed(2)} USDT</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-binance-text-secondary">{t('transfer.time')}</span>
                  <span className="text-white">{tx.timestamp.toLocaleTimeString()}</span>
                </div>
              </div>

              <button
                onClick={() => {
                  setShowTransferModal(false)
                  setStep('form')
                  setToAddress('')
                  setAmount('')
                }}
                className="w-full bg-binance-yellow hover:bg-binance-yellow-hover text-binance-bg font-semibold py-3 rounded-xl transition-colors"
              >
                {t('transfer.done')}
              </button>
            </div>
          )}

          {/* ========== STEP: ERROR ========== */}
          {step === 'error' && (
            <div className="flex flex-col items-center py-8 gap-5">
              <div className="w-20 h-20 rounded-full border-2 border-binance-red bg-binance-red/10 flex items-center justify-center">
                <X size={38} className="text-binance-red" />
              </div>
              <div className="text-center">
                <p className="text-base font-semibold text-white">{t('transfer.errorTitle')}</p>
                <p className="text-sm text-binance-text-secondary mt-1">
                  {t('transfer.errorSubtitle')}
                </p>
              </div>
              <button
                onClick={() => setStep('form')}
                className="w-full bg-binance-yellow hover:bg-binance-yellow-hover text-binance-bg font-semibold py-3 rounded-xl transition-colors"
              >
                {t('transfer.tryAgain')}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
