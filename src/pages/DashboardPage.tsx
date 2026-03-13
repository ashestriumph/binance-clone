import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Search, MoreVertical, Download, Upload, ArrowLeftRight, ChevronDown } from 'lucide-react'
import DashboardSidebar from '../components/DashboardSidebar'
import { useWallet } from '../context/WalletContext'

const SPOT_COINS = [
  {
    symbol: 'BTC',
    name: 'Bitcoin',
    iconBg: '#F7931A',
    initial: 'B',
    tags: [],
  },
  {
    symbol: 'ETH',
    name: 'Ethereum',
    iconBg: '#627EEA',
    initial: 'E',
    tags: [],
  },
  {
    symbol: 'BNB',
    name: 'BNB',
    iconBg: '#F3BA2F',
    initial: 'B',
    tags: [{ label: 'Soft Staking', color: '#F3BA2F' }],
  },
  {
    symbol: 'USDT',
    name: 'TetherUS',
    iconBg: '#26A17B',
    initial: '₮',
    tags: [],
  },
]

export default function DashboardPage() {
  const navigate = useNavigate()
  const { usdtBalance, status, setShowConnectModal } = useWallet()
  const [balanceHidden, setBalanceHidden] = useState(false)
  const [hideSmall, setHideSmall] = useState(false)
  const [search, setSearch] = useState('')

  const isConnected = status === 'connected'
  const usdtVal = isConnected ? usdtBalance : 0

  const getAmount = (symbol: string) => {
    if (!isConnected) return 0
    if (symbol === 'USDT') return usdtVal
    return 0
  }

  const filtered = SPOT_COINS.filter((c) => {
    if (hideSmall && getAmount(c.symbol) < 1) return false
    if (search && !c.symbol.toLowerCase().includes(search.toLowerCase()) && !c.name.toLowerCase().includes(search.toLowerCase())) return false
    return true
  })

  const totalBTC = isConnected ? usdtVal / 66934 : 0
  const totalUSD = isConnected ? usdtVal : 0

  return (
    <div className="flex flex-1 min-h-[calc(100vh-56px)]">
      <DashboardSidebar />

      <div className="flex-1 overflow-auto bg-binance-bg">
        {/* Estimated Balance */}
        <div className="border-b border-binance-border px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-base text-binance-text-secondary">Estimated Balance</span>
                <button onClick={() => setBalanceHidden(!balanceHidden)} className="text-binance-text-secondary hover:text-white transition-colors">
                  {balanceHidden ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>

              <div className="flex items-baseline gap-3">
                <span className="text-3xl font-bold text-white">
                  {balanceHidden ? '******' : totalBTC.toFixed(8)}
                </span>
                <div className="flex items-center gap-1 text-binance-text-secondary text-sm">
                  <span>BTC</span>
                  <ChevronDown size={13} />
                </div>
              </div>

              <div className="mt-1 text-sm text-binance-text-secondary">
                ≈ ${balanceHidden ? '***' : totalUSD.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>

              <div className="mt-1 text-sm text-binance-text-secondary">
                Today's PnL{' '}
                <span className="text-binance-green">
                  + $0.00(0.00%)
                </span>
                <button className="ml-1 text-binance-text-secondary hover:text-binance-yellow transition-colors">›</button>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-2">
              {isConnected ? (
                <>
                  <ActionBtn
                    icon={<Download size={14} />}
                    label="Deposit"
                    onClick={() => navigate('/deposit')}
                  />
                  <ActionBtn
                    icon={<Upload size={14} />}
                    label="Withdraw"
                    onClick={() => navigate('/withdraw')}
                    active
                  />
                  <ActionBtn
                    icon={<ArrowLeftRight size={14} />}
                    label="Transfer"
                    onClick={() => navigate('/withdraw')}
                  />
                  <button className="w-8 h-8 flex items-center justify-center border border-binance-border rounded hover:bg-binance-bg-hover transition-colors text-binance-text-secondary">
                    <MoreVertical size={15} />
                  </button>
                </>
              ) : (
                <button
                  onClick={() => setShowConnectModal(true)}
                  className="bg-binance-yellow hover:bg-binance-yellow-hover text-binance-bg text-sm font-semibold px-4 py-2 rounded transition-colors"
                >
                  Deposit
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Spot Section */}
        <div className="px-8 py-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-white">Spot</h2>
            <div className="flex items-center gap-4">
              {/* Search */}
              <div className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-binance-text-secondary" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search"
                  className="bg-binance-bg-secondary border border-binance-border rounded-lg pl-8 pr-3 py-1.5 text-sm text-white placeholder-binance-text-secondary focus:outline-none focus:border-binance-yellow transition-colors w-40"
                />
              </div>

              {/* Small Amount Exchange */}
              <button className="flex items-center gap-1.5 text-sm text-binance-text-secondary hover:text-white transition-colors border border-binance-border rounded-lg px-3 py-1.5">
                <div className="w-4 h-4 rounded-full bg-binance-yellow/20 flex items-center justify-center">
                  <span className="text-binance-yellow text-[9px] font-bold">≈</span>
                </div>
                Small Amount Exchange
              </button>

              {/* Hide small */}
              <label className="flex items-center gap-2 text-sm text-binance-text-secondary cursor-pointer">
                <input
                  type="checkbox"
                  checked={hideSmall}
                  onChange={(e) => setHideSmall(e.target.checked)}
                  className="w-4 h-4 accent-binance-yellow"
                />
                Hide assets &lt;1 USD
              </label>
            </div>
          </div>

          {/* Table */}
          <div className="border border-binance-border rounded-xl overflow-hidden">
            {/* Table Header */}
            <div className="grid grid-cols-4 px-6 py-3 bg-binance-bg-secondary border-b border-binance-border">
              <div className="flex items-center gap-1 text-xs text-binance-text-secondary">
                Coin
                <button className="hover:text-white transition-colors">↕</button>
              </div>
              <div className="flex items-center gap-1 text-xs text-binance-text-secondary">
                Amount
                <button className="hover:text-white transition-colors">↕</button>
              </div>
              <div className="flex items-center gap-1 text-xs text-binance-text-secondary">
                Available
                <button className="hover:text-white transition-colors">↕</button>
              </div>
              <div className="text-xs text-binance-text-secondary text-right">Action</div>
            </div>

            {/* Table Rows */}
            {filtered.map((coin, i) => {
              const amount = getAmount(coin.symbol)
              const usdEquiv = coin.symbol === 'USDT' ? amount : 0
              return (
                <div
                  key={coin.symbol}
                  className={`grid grid-cols-4 px-6 py-4 items-center hover:bg-binance-bg-hover transition-colors ${i !== 0 ? 'border-t border-binance-border' : ''}`}
                >
                  {/* Coin */}
                  <div className="flex items-center gap-3">
                    <div
                      className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold shrink-0"
                      style={{ backgroundColor: coin.iconBg }}
                    >
                      {coin.initial}
                    </div>
                    <div>
                      <div className="text-sm font-medium text-white flex items-center gap-2">
                        {coin.symbol}
                        {coin.tags.map((tag) => (
                          <span
                            key={tag.label}
                            className="text-[10px] px-1.5 py-0.5 rounded border flex items-center gap-1"
                            style={{ borderColor: tag.color, color: tag.color }}
                          >
                            {tag.label} ›
                          </span>
                        ))}
                      </div>
                      <div className="text-xs text-binance-text-secondary">{coin.name}</div>
                    </div>
                  </div>

                  {/* Amount */}
                  <div>
                    <div className="text-sm text-white">
                      {balanceHidden ? '***' : amount.toFixed(2)}
                    </div>
                    <div className="text-xs text-binance-text-secondary">
                      ${balanceHidden ? '***' : usdEquiv.toFixed(2)}
                    </div>
                  </div>

                  {/* Available */}
                  <div className="text-sm text-white">
                    {balanceHidden ? '***' : amount.toFixed(2)}
                  </div>

                  {/* Action */}
                  <div className="flex items-center gap-3 justify-end">
                    <button
                      onClick={() => navigate('/withdraw')}
                      className="text-sm text-binance-yellow hover:underline"
                    >
                      Convert
                    </button>
                    <button className="text-sm text-binance-yellow hover:underline">
                      Earn
                    </button>
                    <button className="text-binance-text-secondary hover:text-white transition-colors">
                      <MoreVertical size={15} />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}

function ActionBtn({
  icon,
  label,
  onClick,
  active,
}: {
  icon: React.ReactNode
  label: string
  onClick?: () => void
  active?: boolean
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-1.5 text-sm font-medium px-4 py-1.5 rounded border transition-colors ${
        active
          ? 'border-binance-yellow text-binance-yellow hover:bg-binance-yellow/10'
          : 'border-binance-border text-binance-text-secondary hover:bg-binance-bg-hover hover:text-white'
      }`}
    >
      {icon}
      {label}
    </button>
  )
}
