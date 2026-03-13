import { ChevronRight } from 'lucide-react'
import { CoinPrice } from '../types'
import { useTranslation } from 'react-i18next'

interface MarketWidgetProps {
  coins: CoinPrice[]
  activeTab: 'popular' | 'new'
  onTabChange: (tab: 'popular' | 'new') => void
}

export default function MarketWidget({ coins, activeTab, onTabChange }: MarketWidgetProps) {
  const { t } = useTranslation()
  const formatPrice = (price: number) => {
    if (price >= 1000) return price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    if (price >= 1) return price.toFixed(2)
    return price.toFixed(4)
  }

  return (
    <div className="bg-binance-bg-card border border-binance-border rounded-xl overflow-hidden">
      {/* Tabs */}
      <div className="flex items-center justify-between px-4 pt-4 pb-2">
        <div className="flex items-center gap-4">
          <button
            onClick={() => onTabChange('popular')}
            className={`text-sm font-medium pb-2 border-b-2 transition-colors ${
              activeTab === 'popular'
                ? 'text-binance-text border-binance-yellow'
                : 'text-binance-text-secondary border-transparent hover:text-binance-text'
            }`}
          >
            {t('market.popular')}
          </button>
          <button
            onClick={() => onTabChange('new')}
            className={`text-sm font-medium pb-2 border-b-2 transition-colors ${
              activeTab === 'new'
                ? 'text-binance-text border-binance-yellow'
                : 'text-binance-text-secondary border-transparent hover:text-binance-text'
            }`}
          >
            {t('market.newListing')}
          </button>
        </div>
        <button className="flex items-center gap-0.5 text-xs text-binance-text-secondary hover:text-binance-yellow transition-colors">
          {t('market.viewAllCoins')} <ChevronRight size={12} />
        </button>
      </div>

      {/* Coin List */}
      <div className="divide-y divide-binance-border">
        {coins.map((coin) => (
          <CoinRow key={coin.symbol} coin={coin} formatPrice={formatPrice} />
        ))}
      </div>
    </div>
  )
}

function CoinRow({ coin, formatPrice }: { coin: CoinPrice; formatPrice: (p: number) => string }) {
  const isPositive = coin.change24h >= 0

  return (
    <div className="flex items-center justify-between px-4 py-3 hover:bg-binance-bg-hover cursor-pointer transition-colors group">
      {/* Icon + Name */}
      <div className="flex items-center gap-3 w-36">
        <CoinIcon coin={coin} />
        <div>
          <div className="text-sm font-medium text-binance-text group-hover:text-binance-yellow transition-colors">
            {coin.symbol}
          </div>
          <div className="text-xs text-binance-text-secondary">{coin.name}</div>
        </div>
      </div>

      {/* Price */}
      <div className="text-sm font-medium text-binance-text text-right">
        ${formatPrice(coin.price)}
      </div>

      {/* Change */}
      <div
        className={`text-sm font-medium text-right w-16 ${
          isPositive ? 'text-binance-green' : 'text-binance-red'
        }`}
      >
        {isPositive ? '+' : ''}{coin.change24h.toFixed(2)}%
      </div>
    </div>
  )
}

function CoinIcon({ coin }: { coin: CoinPrice }) {
  return (
    <div
      className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0 overflow-hidden"
      style={{ backgroundColor: coin.iconBg }}
    >
      <img
        src={coin.iconUrl}
        alt={coin.symbol}
        className="w-full h-full object-cover"
        onError={(e) => {
          const target = e.currentTarget
          target.style.display = 'none'
          target.parentElement!.innerHTML = coin.symbol.charAt(0)
        }}
      />
    </div>
  )
}
