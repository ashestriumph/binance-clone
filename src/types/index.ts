export interface CoinPrice {
  symbol: string
  name: string
  price: number
  change24h: number
  volume24h: number
  iconUrl: string
  iconBg: string
}

export interface NewsItem {
  id: number
  title: string
  date: string
  url: string
}

export interface WalletState {
  usdtBalance: number
  btcBalance: number
  totalUSD: number
  todayPnL: number
  todayPnLPercent: number
}

export interface OrderBookEntry {
  price: number
  amount: number
  total: number
}
