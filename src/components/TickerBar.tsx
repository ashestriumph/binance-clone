import { Volume2 } from 'lucide-react'

interface TickerBarProps {
  items: string[]
  announcement: string
  date: string
}

export default function TickerBar({ items, announcement, date }: TickerBarProps) {
  const doubled = [...items, ...items]

  return (
    <div className="bg-binance-bg border-t border-binance-border py-2 overflow-hidden">
      <div className="flex items-center gap-4">
        {/* Announcement icon + text */}
        <div className="shrink-0 flex items-center gap-2 pl-4">
          <Volume2 size={14} className="text-binance-text-secondary" />
          <span className="text-xs text-binance-text-secondary whitespace-nowrap">
            {announcement}
          </span>
          <span className="text-xs text-binance-text-secondary">{date}</span>
        </div>

        {/* Divider */}
        <div className="h-4 w-px bg-binance-border shrink-0" />

        {/* Scrolling ticker */}
        <div className="flex-1 overflow-hidden">
          <div className="ticker-animate flex gap-8 w-max">
            {doubled.map((item, idx) => {
              const isPositive = item.includes('+')
              return (
                <span
                  key={idx}
                  className={`text-xs font-medium whitespace-nowrap ${
                    isPositive ? 'text-binance-green' : 'text-binance-red'
                  }`}
                >
                  {item}
                </span>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
