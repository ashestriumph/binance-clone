import { useNavigate, useLocation } from 'react-router-dom'
import {
  LayoutDashboard,
  ChevronDown,
  ChevronRight,
  Layers,
  ClipboardList,
  Gift,
  Users,
  User,
  Network,
  Settings,
} from 'lucide-react'
import { useState } from 'react'

interface SidebarItem {
  id: string
  label: string
  icon?: React.ReactNode
  path?: string
  children?: { label: string; path: string }[]
  defaultOpen?: boolean
}

const SIDEBAR_ITEMS: SidebarItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={16} />, path: '/dashboard' },
  {
    id: 'assets',
    label: 'Assets',
    icon: <Layers size={16} />,
    defaultOpen: true,
    children: [
      { label: 'Overview', path: '/dashboard/overview' },
      { label: 'Spot', path: '/dashboard/spot' },
      { label: 'Margin', path: '/dashboard/margin' },
      { label: 'Funding', path: '/dashboard/funding' },
      { label: 'Third-Party Wallet', path: '/dashboard/third-party' },
    ],
  },
  { id: 'orders', label: 'Orders', icon: <ClipboardList size={16} />, path: '/dashboard/orders', children: [] },
  { id: 'rewards', label: 'Rewards Hub', icon: <Gift size={16} />, path: '/dashboard/rewards' },
  { id: 'referral', label: 'Referral', icon: <Users size={16} />, path: '/dashboard/referral' },
  { id: 'account', label: 'Account', icon: <User size={16} />, path: '/dashboard/account', children: [] },
  { id: 'subaccounts', label: 'Sub Accounts', icon: <Network size={16} />, path: '/dashboard/subaccounts' },
  { id: 'settings', label: 'Settings', icon: <Settings size={16} />, path: '/dashboard/settings' },
]

export default function DashboardSidebar() {
  const navigate = useNavigate()
  const location = useLocation()
  const [openSections, setOpenSections] = useState<Set<string>>(new Set(['assets']))

  const toggleSection = (id: string) => {
    setOpenSections((prev) => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  const isActive = (path: string) => location.pathname === path

  return (
    <aside className="w-48 shrink-0 border-r border-binance-border bg-binance-bg flex flex-col py-4">
      {SIDEBAR_ITEMS.map((item) => (
        <div key={item.id}>
          {item.children !== undefined ? (
            <>
              <button
                onClick={() => toggleSection(item.id)}
                className="w-full flex items-center justify-between px-4 py-2.5 text-sm text-binance-text-secondary hover:text-binance-text hover:bg-binance-bg-hover transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-binance-text-secondary">{item.icon}</span>
                  {item.label}
                </div>
                {openSections.has(item.id) ? (
                  <ChevronDown size={12} />
                ) : (
                  <ChevronRight size={12} />
                )}
              </button>
              {openSections.has(item.id) && item.children && item.children.length > 0 && (
                <div className="ml-4 border-l border-binance-border">
                  {item.children.map((child) => (
                    <button
                      key={child.path}
                      onClick={() => navigate(child.path)}
                      className={`w-full text-left px-4 py-2 text-sm transition-colors block ${
                        isActive(child.path)
                          ? 'text-white font-medium bg-binance-bg-hover border-l-2 border-binance-yellow -ml-px'
                          : 'text-binance-text-secondary hover:text-binance-text hover:bg-binance-bg-hover'
                      }`}
                    >
                      {child.label}
                    </button>
                  ))}
                </div>
              )}
            </>
          ) : (
            <button
              onClick={() => item.path && navigate(item.path)}
              className={`w-full flex items-center gap-2.5 px-4 py-2.5 text-sm transition-colors ${
                item.path && isActive(item.path)
                  ? 'text-white font-medium bg-binance-bg-hover'
                  : 'text-binance-text-secondary hover:text-binance-text hover:bg-binance-bg-hover'
              }`}
            >
              <span>{item.icon}</span>
              {item.label}
            </button>
          )}
        </div>
      ))}
    </aside>
  )
}
