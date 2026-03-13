import { useState } from 'react'
import { Search, Wallet, MessageSquare, ArrowUpDown, Globe, Moon, ChevronDown, Download, LogOut, Send } from 'lucide-react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useWallet } from '../context/WalletContext'
import { useTranslation } from 'react-i18next'

export default function Navbar() {
  const navigate = useNavigate()
  const location = useLocation()
  const { status, address, usdtBalance, setShowConnectModal, disconnect } = useWallet()
  const { t, i18n } = useTranslation()
  const [showLangMenu, setShowLangMenu] = useState(false)

  const shortAddr = address ? `${address.slice(0, 6)}...${address.slice(-4)}` : ''
  const isConnected = status === 'connected'

  const navItems = [
    { label: t('nav.buyCrypto'), path: '/' },
    { label: t('nav.markets'),   path: '/' },
    { label: t('nav.trade'),     path: '/', hasDropdown: true },
    { label: t('nav.futures'),   path: '/', hasDropdown: true },
    { label: t('nav.earn'),      path: '/', hasDropdown: true },
    { label: t('nav.square'),    path: '/', hasDropdown: true },
    { label: t('nav.more'),      path: '/', hasDropdown: true },
  ]

  const switchLang = (lang: string) => {
    i18n.changeLanguage(lang)
    localStorage.setItem('lang', lang)
    setShowLangMenu(false)
  }

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-binance-bg border-b border-binance-border h-14 flex items-center px-4">
      {/* Logo */}
      <button onClick={() => navigate('/')} className="flex items-center gap-2 mr-6 shrink-0">
        <BinanceLogo />
      </button>

      {/* Nav Items */}
      <div className="flex items-center gap-1 flex-1">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path && item.path !== '/'
          return (
            <button
              key={item.label}
              onClick={() => navigate(item.path)}
              className={`flex items-center gap-0.5 px-3 py-2 text-sm transition-colors whitespace-nowrap rounded ${
                isActive ? 'text-binance-yellow' : 'text-binance-text hover:text-binance-yellow'
              }`}
            >
              {item.label}
              {item.hasDropdown && (
                <ChevronDown size={12} className="text-binance-text-secondary mt-0.5" />
              )}
            </button>
          )
        })}
      </div>

      {/* Right side */}
      <div className="flex items-center gap-2 shrink-0">
        {isConnected ? (
          <>
            <button
              onClick={() => navigate('/withdraw')}
              className="flex items-center gap-1.5 bg-binance-bg-hover hover:bg-binance-border text-binance-text text-sm font-medium px-3 py-1.5 rounded-lg transition-colors border border-binance-border"
            >
              <Send size={13} />
              {t('nav.withdraw')}
            </button>

            <button
              onClick={() => navigate('/dashboard/spot')}
              className="flex items-center gap-1.5 bg-binance-bg-hover hover:bg-binance-border text-binance-text text-sm font-medium px-3 py-1.5 rounded-lg transition-colors border border-binance-border"
            >
              <Wallet size={13} />
              {t('nav.assets')}
            </button>

            <div className="flex items-center gap-2 bg-binance-bg-secondary border border-binance-border rounded-lg px-3 py-1.5">
              <div className="w-2 h-2 rounded-full bg-binance-green animate-pulse" />
              <span className="text-xs font-mono text-binance-text">{shortAddr}</span>
              <span className="text-xs text-binance-text-secondary border-l border-binance-border pl-2">
                {usdtBalance.toLocaleString()} USDT
              </span>
            </div>

            <button
              onClick={disconnect}
              title={t('nav.disconnect')}
              className="w-8 h-8 flex items-center justify-center text-binance-text-secondary hover:text-binance-red hover:bg-binance-bg-hover rounded transition-colors"
            >
              <LogOut size={15} />
            </button>
          </>
        ) : (
          <button
            onClick={() => setShowConnectModal(true)}
            className="flex items-center gap-1.5 bg-binance-yellow hover:bg-binance-yellow-hover text-binance-bg text-sm font-medium px-3 py-1.5 rounded transition-colors"
          >
            <Download size={14} />
            {t('nav.deposit')}
          </button>
        )}

        <IconBtn icon={<Search size={18} />} />
        <IconBtn icon={<MessageSquare size={18} />} />
        <IconBtn icon={<ArrowUpDown size={18} />} />

        {/* Language Switcher */}
        <div className="relative">
          <button
            onClick={() => setShowLangMenu(!showLangMenu)}
            className="w-8 h-8 flex items-center justify-center text-binance-text-secondary hover:text-binance-text hover:bg-binance-bg-hover rounded transition-colors"
          >
            <Globe size={18} />
          </button>
          {showLangMenu && (
            <div className="absolute right-0 top-10 bg-[#1E2329] border border-[#2B3139] rounded-lg overflow-hidden shadow-2xl z-50 w-36">
              <button
                onClick={() => switchLang('en')}
                className={`w-full flex items-center gap-2 px-4 py-2.5 text-sm transition-colors hover:bg-[#2B3139] ${i18n.language === 'en' ? 'text-[#F0B90B]' : 'text-[#EAECEF]'}`}
              >
                <span className="text-base">🇺🇸</span> English
              </button>
              <button
                onClick={() => switchLang('zh')}
                className={`w-full flex items-center gap-2 px-4 py-2.5 text-sm transition-colors hover:bg-[#2B3139] ${i18n.language === 'zh' ? 'text-[#F0B90B]' : 'text-[#EAECEF]'}`}
              >
                <span className="text-base">🇨🇳</span> 中文
              </button>
            </div>
          )}
        </div>

        <IconBtn icon={<Moon size={18} />} />
      </div>
    </nav>
  )
}

function IconBtn({ icon, onClick }: { icon: React.ReactNode; onClick?: () => void }) {
  return (
    <button
      onClick={onClick}
      className="w-8 h-8 flex items-center justify-center text-binance-text-secondary hover:text-binance-text hover:bg-binance-bg-hover rounded transition-colors"
    >
      {icon}
    </button>
  )
}

function BinanceLogo() {
  return (
    <svg width="120" height="24" viewBox="0 0 120 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <g>
        <polygon points="12,2 16,6 12,10 8,6" fill="#F0B90B" />
        <polygon points="6,8 10,12 6,16 2,12" fill="#F0B90B" />
        <polygon points="18,8 22,12 18,16 14,12" fill="#F0B90B" />
        <polygon points="12,14 16,18 12,22 8,18" fill="#F0B90B" />
        <polygon points="12,8 16,12 12,16 8,12" fill="#F0B90B" />
      </g>
      <text x="28" y="17" fill="#F0B90B" fontSize="14" fontWeight="600" fontFamily="IBM Plex Sans, sans-serif" letterSpacing="1">
        BINANCE
      </text>
    </svg>
  )
}
