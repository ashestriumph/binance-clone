import { ChevronRight } from 'lucide-react'
import { NewsItem } from '../types'
import { useTranslation } from 'react-i18next'

interface NewsWidgetProps {
  news: NewsItem[]
}

export default function NewsWidget({ news }: NewsWidgetProps) {
  const { t } = useTranslation()
  return (
    <div className="bg-binance-bg-card border border-binance-border rounded-xl overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-binance-border">
        <span className="text-sm font-medium text-binance-text">{t('market.news')}</span>
        <button className="flex items-center gap-0.5 text-xs text-binance-text-secondary hover:text-binance-yellow transition-colors">
          {t('market.viewAllNews')} <ChevronRight size={12} />
        </button>
      </div>

      {/* News List */}
      <div className="divide-y divide-binance-border">
        {news.map((item) => (
          <a
            key={item.id}
            href={item.url}
            className="flex items-start px-4 py-3 hover:bg-binance-bg-hover transition-colors cursor-pointer group"
          >
            <div className="w-1.5 h-1.5 rounded-full bg-binance-text-secondary mt-1.5 mr-3 shrink-0 group-hover:bg-binance-yellow transition-colors" />
            <p className="text-sm text-binance-text-secondary group-hover:text-binance-text transition-colors leading-relaxed">
              {item.title}
            </p>
          </a>
        ))}
      </div>
    </div>
  )
}
