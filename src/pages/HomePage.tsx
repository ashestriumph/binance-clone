import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronRight, ChevronDown, Eye, Shield, Zap, Globe, Download as DownloadIcon, Twitter, Youtube, Github } from 'lucide-react'
import Hero from '../components/Hero'
import MarketWidget from '../components/MarketWidget'
import NewsWidget from '../components/NewsWidget'
import TickerBar from '../components/TickerBar'
import { useBinancePrices } from '../hooks/useBinancePrices'
import { NEWS, TICKER_ITEMS } from '../data/mockData'
import { useWallet } from '../context/WalletContext'

/* ─── Footer data ─── */
const FOOTER_COLUMNS = [
  {
    title: 'About Us',
    links: ['About', 'Careers', 'Business Contacts', 'Community', 'Binance Blog', 'Tech Blog', 'Terms', 'Privacy', 'Announcements', 'News', 'Press'],
  },
  {
    title: 'Products',
    links: ['Exchange', 'Buy Crypto', 'Pay', 'Academy', 'Live', 'Tax', 'Gift Card', 'Launchpad', 'Auto-Invest', 'ETH Staking', 'NFT', 'BABT', 'Research', 'Charity'],
  },
  {
    title: 'Service',
    links: ['Downloads', 'Desktop Application', 'Buy Crypto', 'Referral', 'Institutional & VIP Services', 'OTC Trading', 'Historical Market Data', 'Trading Fee Rate', 'Trading Rules', 'Listing Application', 'P2P Merchant Application', 'Historical Market Data', 'Proof of Reserves'],
  },
  {
    title: 'Support',
    links: ['Give Us Feedback', 'Support Center', 'Submit a Request', 'APIs', 'Fees', 'Trading Rules', 'Binance Verify', 'Law Enforcement Requests', 'Binance Cookie Preferences'],
  },
  {
    title: 'Learn',
    links: ['Learn & Earn', 'Browse Crypto Prices', 'Bitcoin Price', 'Ethereum Price', 'Browse Crypto Price Predictions', 'Bitcoin Price Prediction', 'Ethereum Price Prediction', 'Buy Bitcoin', 'Buy Ethereum', 'Buy Ripple', 'Buy BNB'],
  },
  {
    title: 'Community',
    links: ['Twitter', 'Instagram', 'Facebook', 'Telegram', 'Reddit', 'YouTube', 'TikTok', 'Discord'],
  },
]

const COMMUNITY_LINKS = [
  { icon: <Twitter size={18} />, label: 'Twitter', color: '#1DA1F2' },
  { icon: <Youtube size={18} />, label: 'YouTube', color: '#FF0000' },
  { icon: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.562 8.248l-1.97 9.289c-.145.658-.537.818-1.084.508l-3-2.21-1.447 1.394c-.16.16-.295.295-.605.295l.213-3.053 5.56-5.023c.242-.213-.054-.333-.373-.12L6.17 14.36l-2.965-.924c-.643-.204-.657-.643.136-.953l11.57-4.461c.537-.194 1.006.131.65.226z"/>
    </svg>
  ), label: 'Telegram', color: '#0088cc' },
  { icon: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0zm5.01 4.744c.688 0 1.25.561 1.25 1.249a1.25 1.25 0 0 1-2.498.056l-2.597-.547-.8 3.747c1.824.07 3.48.632 4.674 1.488.308-.309.73-.491 1.207-.491.968 0 1.754.786 1.754 1.754 0 .716-.435 1.333-1.01 1.614a3.111 3.111 0 0 1 .042.52c0 2.694-3.13 4.87-7.004 4.87-3.874 0-7.004-2.176-7.004-4.87 0-.183.015-.366.043-.534A1.748 1.748 0 0 1 4.028 12c0-.968.786-1.754 1.754-1.754.463 0 .898.196 1.207.49 1.207-.883 2.878-1.43 4.744-1.487l.885-4.182a.342.342 0 0 1 .14-.197.35.35 0 0 1 .238-.042l2.906.617a1.214 1.214 0 0 1 1.108-.701zM9.25 12C8.561 12 8 12.562 8 13.25c0 .687.561 1.248 1.25 1.248.687 0 1.248-.561 1.248-1.249 0-.688-.561-1.249-1.249-1.249zm5.5 0c-.687 0-1.248.561-1.248 1.25 0 .687.561 1.248 1.249 1.248.688 0 1.249-.561 1.249-1.249 0-.687-.562-1.249-1.25-1.249zm-5.466 3.99a.327.327 0 0 0-.231.094.33.33 0 0 0 0 .463c.842.842 2.484.913 2.961.913.477 0 2.105-.056 2.961-.913a.361.361 0 0 0 .029-.463.33.33 0 0 0-.464 0c-.547.533-1.684.73-2.512.73-.828 0-1.979-.196-2.512-.73a.326.326 0 0 0-.232-.095z"/>
    </svg>
  ), label: 'Reddit', color: '#FF4500' },
  { icon: <Github size={18} />, label: 'GitHub', color: '#EAECEF' },
]

const STATS = [
  { value: '350+', label: 'Cryptocurrencies Listed' },
  { value: '<0.10%', label: 'Lowest Transaction Fees' },
  { value: '120M+', label: 'Registered Users' },
  { value: '$65.7B+', label: '24h Trading Volume' },
]

const GET_STARTED_STEPS = [
  { num: '1', title: 'Create a free account', desc: 'Sign up in under 2 minutes, no ID required to start.' },
  { num: '2', title: 'Connect your wallet', desc: 'Connect your Ethereum wallet and see your USDT balance.' },
  { num: '3', title: 'Start trading', desc: 'Buy, sell, and hold 350+ cryptocurrencies instantly.' },
]

const TRADE_PRODUCTS = [
  { title: 'Spot', desc: 'Buy and sell crypto at real-time market price', badge: null },
  { title: 'Margin', desc: 'Trade with up to 10x leverage and borrow funds', badge: null },
  { title: 'P2P', desc: 'Buy and sell crypto with 800+ payment methods', badge: null },
  { title: 'Convert', desc: 'Swap tokens in seconds at zero fees', badge: 'Zero Fees' },
  { title: 'Trading Bots', desc: 'Automate your strategy 24/7', badge: 'New' },
]

const EARN_PRODUCTS = [
  { title: 'Simple Earn', desc: 'Earn up to 200% APR by staking popular coins', apy: '200%' },
  { title: 'ETH Staking', desc: 'Earn ETH staking rewards while keeping liquidity', apy: '~4%' },
  { title: 'BNB Vault', desc: 'Maximize your BNB earnings automatically', apy: 'Flexible' },
  { title: 'Launchpool', desc: 'Farm new token launches for free', apy: 'Variable' },
]

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<'popular' | 'new'>('popular')
  const [activeProductTab, setActiveProductTab] = useState<'trade' | 'earn' | 'nft'>('trade')
  const [marketTab, setMarketTab] = useState<'hot' | 'new' | 'gainers' | 'losers'>('hot')
  const coins = useBinancePrices()
  const navigate = useNavigate()
  const { status, setShowConnectModal } = useWallet()
  const isConnected = status === 'connected'

  const displayCoins = coins.slice(0, 7)

  return (
    <div className="flex flex-col flex-1 bg-[#0B0E11]">

      {/* ═══ SECTION 1: HERO ═══ */}
      <section className="border-b border-[#1E2329]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 min-h-[calc(100vh-56px-48px)] py-8">
            <div className="lg:col-span-3 flex flex-col justify-center">
              <Hero />
            </div>
            <div className="lg:col-span-2 flex flex-col gap-4">
              <MarketWidget coins={coins} activeTab={activeTab} onTabChange={setActiveTab} />
              <NewsWidget news={NEWS} />
            </div>
          </div>
        </div>
      </section>

      {/* ═══ TICKER BAR ═══ */}
      <TickerBar
        items={TICKER_ITEMS}
        announcement="Introducing Fabric Protocol (ROBO): Grab a Share of the 30,000,000 ROBO T..."
        date="2026-03-06"
      />

      {/* ═══ SECTION 2: STATS ═══ */}
      <section className="py-12 border-b border-[#1E2329]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {STATS.map((s) => (
              <div key={s.label} className="text-center">
                <div className="text-3xl lg:text-4xl font-bold text-white mb-1">{s.value}</div>
                <div className="text-sm text-[#848E9C]">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ SECTION 3: GET STARTED ═══ */}
      <section className="py-16 border-b border-[#1E2329]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row items-start gap-12">
            {/* Left */}
            <div className="lg:w-80 shrink-0">
              <h2 className="text-3xl font-bold text-white mb-4 leading-tight">
                Get started in a few minutes
              </h2>
              <p className="text-[#848E9C] text-sm leading-relaxed mb-6">
                Join Binance — trusted by 120+ million users worldwide. Buy and sell 350+ cryptocurrencies with industry-leading low fees.
              </p>
              <button
                onClick={() => isConnected ? navigate('/dashboard/spot') : setShowConnectModal(true)}
                className="flex items-center gap-2 bg-[#F0B90B] hover:bg-[#d4a400] text-black font-semibold px-6 py-3 rounded transition-colors"
              >
                {isConnected ? 'Go to Dashboard' : 'Get Started'}
                <ChevronRight size={16} />
              </button>
            </div>
            {/* Steps */}
            <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-6">
              {GET_STARTED_STEPS.map((step) => (
                <div key={step.num} className="relative">
                  <div className="text-5xl font-bold text-[#1E2329] mb-4 select-none">{step.num}</div>
                  <h3 className="text-base font-semibold text-white mb-2">{step.title}</h3>
                  <p className="text-sm text-[#848E9C] leading-relaxed">{step.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ═══ SECTION 4: MARKETS ═══ */}
      <section className="py-16 border-b border-[#1E2329]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-white mb-6">Market trend</h2>

          {/* Market tabs */}
          <div className="flex items-center gap-6 border-b border-[#1E2329] mb-0">
            {(['hot', 'new', 'gainers', 'losers'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setMarketTab(tab)}
                className={`pb-3 text-sm font-medium capitalize transition-colors border-b-2 -mb-px ${
                  marketTab === tab
                    ? 'text-white border-[#F0B90B]'
                    : 'text-[#848E9C] border-transparent hover:text-white'
                }`}
              >
                {tab === 'hot' ? '🔥 Hot' : tab === 'new' ? '✨ New Listing' : tab === 'gainers' ? '📈 Top Gainers' : '📉 Top Losers'}
              </button>
            ))}
          </div>

          {/* Market table */}
          <div className="border border-[#1E2329] rounded-xl overflow-hidden mt-4">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[#1E2329] bg-[#0B0E11]">
                  <th className="text-left px-6 py-3 text-xs text-[#848E9C] font-medium">Name</th>
                  <th className="text-right px-6 py-3 text-xs text-[#848E9C] font-medium">Last Price</th>
                  <th className="text-right px-6 py-3 text-xs text-[#848E9C] font-medium">24h Change</th>
                  <th className="text-right px-6 py-3 text-xs text-[#848E9C] font-medium hidden md:table-cell">Market Cap</th>
                  <th className="text-right px-6 py-3 text-xs text-[#848E9C] font-medium"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1E2329]">
                {displayCoins.map((coin) => {
                  const isPos = coin.change24h >= 0
                  return (
                    <tr key={coin.symbol} className="hover:bg-[#1E2329] transition-colors cursor-pointer group">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold shrink-0"
                            style={{ backgroundColor: coin.iconBg }}>
                            {coin.symbol.charAt(0)}
                          </div>
                          <div>
                            <div className="text-sm font-semibold text-white group-hover:text-[#F0B90B] transition-colors">{coin.symbol}</div>
                            <div className="text-xs text-[#848E9C]">{coin.name}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <span className="text-sm font-medium text-white">
                          ${coin.price >= 1000
                            ? coin.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
                            : coin.price >= 1
                            ? coin.price.toFixed(2)
                            : coin.price.toFixed(4)}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <span className={`text-sm font-medium ${isPos ? 'text-[#0ECB81]' : 'text-[#F6465D]'}`}>
                          {isPos ? '+' : ''}{coin.change24h.toFixed(2)}%
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right hidden md:table-cell">
                        <span className="text-sm text-[#848E9C]">
                          ${(coin.volume24h / 1e9).toFixed(1)}B
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button className="text-xs text-[#F0B90B] border border-[#F0B90B] hover:bg-[#F0B90B] hover:text-black px-3 py-1 rounded transition-colors font-medium">
                          Trade
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          <div className="flex justify-center mt-6">
            <button className="flex items-center gap-2 text-sm text-[#F0B90B] hover:text-[#d4a400] font-medium transition-colors">
              See All 350+ Coins <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </section>

      {/* ═══ SECTION 5: PRODUCTS ═══ */}
      <section className="py-16 border-b border-[#1E2329]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-white mb-8">Explore the Binance ecosystem</h2>

          {/* Product tabs */}
          <div className="flex items-center gap-2 mb-8">
            {(['trade', 'earn', 'nft'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveProductTab(tab)}
                className={`px-5 py-2 rounded-full text-sm font-medium transition-colors ${
                  activeProductTab === tab
                    ? 'bg-[#F0B90B] text-black'
                    : 'bg-[#1E2329] text-[#848E9C] hover:text-white'
                }`}
              >
                {tab === 'trade' ? 'Trade' : tab === 'earn' ? 'Earn' : 'NFT & Web3'}
              </button>
            ))}
          </div>

          {activeProductTab === 'trade' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {TRADE_PRODUCTS.map((p) => (
                <div key={p.title}
                  className="bg-[#1E2329] hover:bg-[#2B3139] border border-[#2B3139] hover:border-[#F0B90B]/30 rounded-xl p-6 cursor-pointer transition-all group">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-base font-semibold text-white group-hover:text-[#F0B90B] transition-colors">{p.title}</span>
                    {p.badge && (
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${p.badge === 'Zero Fees' ? 'bg-[#0ECB81]/20 text-[#0ECB81]' : 'bg-[#F0B90B]/20 text-[#F0B90B]'}`}>
                        {p.badge}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-[#848E9C] leading-relaxed">{p.desc}</p>
                  <div className="flex items-center gap-1 mt-4 text-xs text-[#F0B90B] opacity-0 group-hover:opacity-100 transition-opacity">
                    Start trading <ChevronRight size={12} />
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeProductTab === 'earn' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {EARN_PRODUCTS.map((p) => (
                <div key={p.title}
                  className="bg-[#1E2329] hover:bg-[#2B3139] border border-[#2B3139] hover:border-[#F0B90B]/30 rounded-xl p-6 cursor-pointer transition-all group">
                  <div className="text-2xl font-bold text-[#F0B90B] mb-2">{p.apy} <span className="text-sm font-normal text-[#848E9C]">APR</span></div>
                  <div className="text-base font-semibold text-white group-hover:text-[#F0B90B] transition-colors mb-2">{p.title}</div>
                  <p className="text-sm text-[#848E9C] leading-relaxed">{p.desc}</p>
                </div>
              ))}
            </div>
          )}

          {activeProductTab === 'nft' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { title: 'NFT Marketplace', desc: 'Discover, collect and sell extraordinary NFTs on the world\'s largest NFT marketplace.' },
                { title: 'Web3 Wallet', desc: 'Your gateway to Web3 — manage assets, interact with dApps securely.' },
                { title: 'Binance Pay', desc: 'Pay with crypto globally — zero fees, instant transfers in 70+ currencies.' },
              ].map((item) => (
                <div key={item.title}
                  className="bg-[#1E2329] border border-[#2B3139] hover:border-[#F0B90B]/30 rounded-xl p-6 cursor-pointer transition-all group hover:bg-[#2B3139]">
                  <h3 className="text-base font-semibold text-white group-hover:text-[#F0B90B] transition-colors mb-2">{item.title}</h3>
                  <p className="text-sm text-[#848E9C] leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ═══ SECTION 6: SECURITY / TRUST ═══ */}
      <section className="py-16 border-b border-[#1E2329]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-white mb-2 text-center">Trusted by millions worldwide</h2>
          <p className="text-[#848E9C] text-center text-sm mb-12">Industry-leading security and reliability since 2017</p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: <Shield size={28} className="text-[#F0B90B]" />, title: 'Secure Asset Fund (SAFU)', desc: 'Emergency insurance fund holding 10% of all trading fees to protect users.' },
              { icon: <Zap size={28} className="text-[#F0B90B]" />, title: 'Industry-leading Speed', desc: '1.4 million transactions per second with ultra-low latency matching engine.' },
              { icon: <Eye size={28} className="text-[#F0B90B]" />, title: 'Proof of Reserves', desc: 'Real-time 1:1 asset backing, verified by independent third parties.' },
              { icon: <Globe size={28} className="text-[#F0B90B]" />, title: '180+ Countries', desc: 'Available in 180+ countries with 24/7 multilingual customer support.' },
            ].map((item) => (
              <div key={item.title} className="bg-[#1E2329] border border-[#2B3139] rounded-xl p-6">
                <div className="mb-4">{item.icon}</div>
                <h3 className="text-sm font-semibold text-white mb-2">{item.title}</h3>
                <p className="text-xs text-[#848E9C] leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ SECTION 7: DOWNLOAD APP ═══ */}
      <section className="py-16 border-b border-[#1E2329]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row items-center gap-12">
            <div className="flex-1">
              <h2 className="text-3xl font-bold text-white mb-4 leading-tight">
                Trade on the go.<br />
                <span className="text-[#F0B90B]">Anywhere, anytime.</span>
              </h2>
              <p className="text-[#848E9C] text-sm leading-relaxed mb-8 max-w-md">
                Compatible with multiple devices, start trading with safety and convenience. All available on our app.
              </p>
              <div className="flex flex-wrap gap-3 mb-6">
                <button className="flex items-center gap-2 bg-[#1E2329] border border-[#2B3139] hover:border-[#F0B90B] text-white text-sm px-4 py-2.5 rounded-lg transition-colors">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/></svg>
                  App Store
                </button>
                <button className="flex items-center gap-2 bg-[#1E2329] border border-[#2B3139] hover:border-[#F0B90B] text-white text-sm px-4 py-2.5 rounded-lg transition-colors">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M3.18 23.76c.3.17.64.22.99.14l12.12-6.99-2.81-2.79-10.3 9.64zM.75 1.02C.29 1.33 0 1.86 0 2.53v18.95c0 .67.29 1.2.75 1.51l.08.05 10.62-10.62v-.25L.83.97.75 1.02zM20.94 10.37l-2.98-1.72-3.13 3.13 3.13 3.08 3-1.73c.86-.49.86-1.28-.02-1.76zM4.17.24L16.29 7.2l-2.81 2.81L4.17.24z"/></svg>
                  Google Play
                </button>
                <button className="flex items-center gap-2 bg-[#1E2329] border border-[#2B3139] hover:border-[#F0B90B] text-white text-sm px-4 py-2.5 rounded-lg transition-colors">
                  <DownloadIcon size={16} />
                  APK Download
                </button>
              </div>
              {/* QR */}
              <div className="flex items-center gap-3 mt-2">
                <div className="w-24 h-24 bg-white rounded-lg p-1.5 flex items-center justify-center">
                  <div className="grid grid-cols-5 gap-0.5 w-full h-full">
                    {Array.from({ length: 25 }).map((_, i) => (
                      <div key={i} className={`rounded-sm ${[0,1,2,3,4,5,9,10,14,15,19,20,21,22,23,24,6,12,18].includes(i) ? 'bg-black' : 'bg-white'}`} />
                    ))}
                  </div>
                </div>
                <p className="text-xs text-[#848E9C] leading-relaxed max-w-32">
                  Scan to download<br />the Binance app
                </p>
              </div>
            </div>

            {/* Phone mockup */}
            <div className="shrink-0 relative">
              <div className="w-56 h-96 bg-gradient-to-b from-[#1E2329] to-[#0B0E11] border border-[#2B3139] rounded-3xl flex flex-col items-center justify-center gap-4 relative overflow-hidden">
                <div className="absolute top-3 w-16 h-1.5 bg-[#2B3139] rounded-full" />
                <div className="p-6 text-center">
                  <div className="flex items-center justify-center gap-1 mb-4">
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                      <polygon points="12,2 16,6 12,10 8,6" fill="#F0B90B" />
                      <polygon points="6,8 10,12 6,16 2,12" fill="#F0B90B" />
                      <polygon points="18,8 22,12 18,16 14,12" fill="#F0B90B" />
                      <polygon points="12,14 16,18 12,22 8,18" fill="#F0B90B" />
                      <polygon points="12,8 16,12 12,16 8,12" fill="#F0B90B" />
                    </svg>
                    <span className="text-[#F0B90B] font-bold text-lg">BINANCE</span>
                  </div>
                  <div className="text-xs text-[#848E9C] mb-3">Portfolio Value</div>
                  <div className="text-2xl font-bold text-white mb-1">$500,000</div>
                  <div className="text-xs text-[#0ECB81] mb-6">+0.00% Today</div>
                  <div className="flex gap-2">
                    <div className="flex-1 bg-[#F0B90B] text-black text-xs font-bold py-1.5 rounded-lg">Buy</div>
                    <div className="flex-1 bg-[#2B3139] text-white text-xs font-bold py-1.5 rounded-lg">Sell</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══ FOOTER ═══ */}
      <footer className="bg-[#0B0E11] border-t border-[#1E2329] pt-12 pb-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* Community icons */}
          <div className="flex items-center gap-4 mb-10">
            {COMMUNITY_LINKS.map((c) => (
              <button key={c.label}
                className="w-8 h-8 flex items-center justify-center text-[#848E9C] hover:text-white transition-colors"
                title={c.label}>
                {c.icon}
              </button>
            ))}
          </div>

          {/* Footer columns */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8 mb-10">
            {FOOTER_COLUMNS.map((col) => (
              <div key={col.title}>
                <h4 className="text-xs font-semibold text-white uppercase tracking-wider mb-4">{col.title}</h4>
                <ul className="space-y-2.5">
                  {col.links.map((link) => (
                    <li key={link}>
                      <a href="#" className="text-xs text-[#848E9C] hover:text-white transition-colors">
                        {link}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Divider */}
          <div className="border-t border-[#1E2329] pt-6">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              {/* Logo */}
              <div className="flex items-center gap-2">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                  <polygon points="12,2 16,6 12,10 8,6" fill="#F0B90B" />
                  <polygon points="6,8 10,12 6,16 2,12" fill="#F0B90B" />
                  <polygon points="18,8 22,12 18,16 14,12" fill="#F0B90B" />
                  <polygon points="12,14 16,18 12,22 8,18" fill="#F0B90B" />
                  <polygon points="12,8 16,12 12,16 8,12" fill="#F0B90B" />
                </svg>
                <span className="text-xs text-[#848E9C]">© 2026 Binance.com. All rights reserved.</span>
              </div>

              {/* Language + Cookie */}
              <div className="flex items-center gap-4">
                <button className="flex items-center gap-1.5 text-xs text-[#848E9C] hover:text-white transition-colors">
                  <Globe size={13} />
                  English
                  <ChevronDown size={11} />
                </button>
                <button className="text-xs text-[#848E9C] hover:text-white transition-colors">
                  Cookie Preferences
                </button>
              </div>
            </div>

            {/* Disclaimer */}
            <p className="text-[10px] text-[#474D57] mt-4 leading-relaxed max-w-4xl">
              Binance is not responsible for the reliability and accuracy of third-party content posted on this platform.
              Crypto assets are volatile. Binance is not responsible for any losses you may incur.
              This is a demo application for educational purposes only.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
