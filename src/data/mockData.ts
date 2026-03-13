import { CoinPrice, NewsItem, WalletState } from '../types'

export const WALLET: WalletState = {
  usdtBalance: 500000,
  btcBalance: 0,
  totalUSD: 500000,
  todayPnL: 0,
  todayPnLPercent: 0,
}

export const INITIAL_COINS: CoinPrice[] = [
  {
    symbol: 'BTC',
    name: 'Bitcoin',
    price: 66934.02,
    change24h: -1.52,
    volume24h: 28500000000,
    iconUrl: 'https://assets.coingecko.com/coins/images/1/small/bitcoin.png',
    iconBg: '#F7931A',
  },
  {
    symbol: 'ETH',
    name: 'Ethereum',
    price: 1943.21,
    change24h: -1.64,
    volume24h: 12400000000,
    iconUrl: 'https://assets.coingecko.com/coins/images/279/small/ethereum.png',
    iconBg: '#627EEA',
  },
  {
    symbol: 'BNB',
    name: 'BNB',
    price: 617.10,
    change24h: -1.62,
    volume24h: 1800000000,
    iconUrl: 'https://assets.coingecko.com/coins/images/825/small/bnb-icon2_2x.png',
    iconBg: '#F3BA2F',
  },
  {
    symbol: 'XRP',
    name: 'XRP',
    price: 1.35,
    change24h: -0.86,
    volume24h: 3200000000,
    iconUrl: 'https://assets.coingecko.com/coins/images/44/small/xrp-symbol-white-128.png',
    iconBg: '#346AA9',
  },
  {
    symbol: 'SOL',
    name: 'Solana',
    price: 148.72,
    change24h: 2.34,
    volume24h: 4100000000,
    iconUrl: 'https://assets.coingecko.com/coins/images/4128/small/solana.png',
    iconBg: '#9945FF',
  },
  {
    symbol: 'DOGE',
    name: 'Dogecoin',
    price: 0.1423,
    change24h: 3.21,
    volume24h: 980000000,
    iconUrl: 'https://assets.coingecko.com/coins/images/5/small/dogecoin.png',
    iconBg: '#C3A634',
  },
]

export const NEWS: NewsItem[] = [
  {
    id: 1,
    title: 'Pi Coin Faces Resistance After Breakout',
    date: '2026-03-06',
    url: '#',
  },
  {
    id: 2,
    title: 'Malaysia Continues Search for MH370 Without New Leads',
    date: '2026-03-06',
    url: '#',
  },
  {
    id: 3,
    title: 'Tokenized Real-World Assets Reach $24.9 Billion, Diversification Evident',
    date: '2026-03-06',
    url: '#',
  },
  {
    id: 4,
    title: 'Machi Faces Significant Losses in HyperLiquid Trading',
    date: '2026-03-06',
    url: '#',
  },
  {
    id: 5,
    title: 'Ethereum Layer 2 Solutions Hit Record Transaction Volume',
    date: '2026-03-05',
    url: '#',
  },
]

export const TICKER_ITEMS = [
  'BTC/USDT +2.4%',
  'ETH/USDT -0.8%',
  'BNB/USDT +1.2%',
  'SOL/USDT +5.1%',
  'XRP/USDT -0.3%',
  'DOGE/USDT +8.7%',
  'ADA/USDT +1.9%',
  'AVAX/USDT -2.1%',
  'MATIC/USDT +3.4%',
  'DOT/USDT -1.5%',
]

// Binance WebSocket symbols to subscribe
export const WS_SYMBOLS = ['btcusdt', 'ethusdt', 'bnbusdt', 'xrpusdt', 'solusdt', 'dogeusdt']

export const SYMBOL_MAP: Record<string, string> = {
  BTCUSDT: 'BTC',
  ETHUSDT: 'ETH',
  BNBUSDT: 'BNB',
  XRPUSDT: 'XRP',
  SOLUSDT: 'SOL',
  DOGEUSDT: 'DOGE',
}
