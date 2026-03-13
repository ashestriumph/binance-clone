import { Eye, EyeOff, ChevronDown, ChevronRight, Wallet } from 'lucide-react'
import { useState } from 'react'
import { useWallet } from '../context/WalletContext'
import { useTranslation } from 'react-i18next'

export default function Hero() {
  const { status, usdtBalance, setShowConnectModal, setShowTransferModal } = useWallet()
  const isConnected = status === 'connected'
  const [hidden, setHidden] = useState(true)
  const { t } = useTranslation()

  const formatUSDT = (val: number) =>
    val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

  return (
    <div className="flex flex-col justify-center h-full py-8">
      {/* Headline */}
      <div className="mb-10">
        <h1 className="text-5xl font-bold leading-tight">
          <span className="text-binance-yellow">{t('hero.headline1')}</span>
          <br />
          <span className="text-white">{t('hero.headline2')}</span>
          <br />
          <span className="text-white">{t('hero.headline3')}</span>
        </h1>
        <button className="mt-5 flex items-center gap-1 text-sm text-binance-text-secondary hover:text-binance-yellow transition-colors">
          {t('hero.learnMore')} <ChevronRight size={14} />
        </button>
      </div>

      {/* Wallet Balance */}
      <div className="mb-6">
        <div className="flex items-center gap-2 text-binance-text-secondary text-sm mb-2">
          <span>{t('hero.estimatedBalance')}</span>
          <button onClick={() => setHidden(!hidden)} className="hover:text-binance-text transition-colors">
            {hidden ? <Eye size={14} /> : <EyeOff size={14} />}
          </button>
        </div>

        <div className="flex items-baseline gap-3 flex-wrap">
          <span className="text-4xl font-bold text-white">
            {hidden ? '******' : isConnected ? formatUSDT(usdtBalance) : '0.00'}
          </span>
          <div className="flex items-center gap-1 text-binance-text-secondary text-sm">
            <span>USDT</span>
            <ChevronDown size={14} />
          </div>
          {isConnected && !hidden && (
            <span className="text-binance-text-secondary text-sm">
              ≈ ${formatUSDT(usdtBalance)}
            </span>
          )}
        </div>

        <div className="mt-2 text-sm text-binance-text-secondary">
          {t('hero.todayPnl')}{' '}
          <span className="text-binance-green">
            $0.00 (0.00%)
          </span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-3 flex-wrap">
        {isConnected ? (
          <>
            <button
              onClick={() => setShowTransferModal(true)}
              className="flex items-center gap-2 bg-binance-yellow hover:bg-binance-yellow-hover text-binance-bg font-semibold text-sm px-6 py-2.5 rounded transition-colors"
            >
              <Wallet size={14} />
              {t('hero.deposit')}
            </button>
            <button className="bg-binance-bg-hover hover:bg-binance-border text-binance-text font-semibold text-sm px-6 py-2.5 rounded transition-colors">
              {t('hero.trade')}
            </button>
            <button className="bg-binance-bg-hover hover:bg-binance-border text-binance-text font-semibold text-sm px-6 py-2.5 rounded transition-colors">
              {t('hero.convert')}
            </button>
          </>
        ) : (
          <>
            <button
              onClick={() => setShowConnectModal(true)}
              className="flex items-center gap-2 bg-binance-yellow hover:bg-binance-yellow-hover text-binance-bg font-semibold text-sm px-6 py-2.5 rounded transition-colors"
            >
              <Wallet size={14} />
              {t('hero.deposit')}
            </button>
            <button className="bg-binance-bg-hover hover:bg-binance-border text-binance-text font-semibold text-sm px-6 py-2.5 rounded transition-colors">
              {t('hero.trade')}
            </button>
            <button className="bg-binance-bg-hover hover:bg-binance-border text-binance-text font-semibold text-sm px-6 py-2.5 rounded transition-colors">
              {t('hero.convert')}
            </button>
          </>
        )}
      </div>

    </div>
  )
}
