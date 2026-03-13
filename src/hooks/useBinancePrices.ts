import { useEffect, useRef, useState } from 'react'
import { CoinPrice } from '../types'
import { INITIAL_COINS, WS_SYMBOLS, SYMBOL_MAP } from '../data/mockData'

export function useBinancePrices() {
  const [coins, setCoins] = useState<CoinPrice[]>(INITIAL_COINS)
  const wsRef = useRef<WebSocket | null>(null)

  useEffect(() => {
    const streams = WS_SYMBOLS.map(s => `${s}@ticker`).join('/')
    const url = `wss://stream.binance.com:9443/stream?streams=${streams}`

    const connect = () => {
      const ws = new WebSocket(url)
      wsRef.current = ws

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data)
          const data = msg.data
          if (!data) return

          const symbolKey = data.s as string
          const coinSymbol = SYMBOL_MAP[symbolKey]
          if (!coinSymbol) return

          setCoins(prev =>
            prev.map(coin => {
              if (coin.symbol !== coinSymbol) return coin
              return {
                ...coin,
                price: parseFloat(data.c),
                change24h: parseFloat(data.P),
                volume24h: parseFloat(data.q),
              }
            })
          )
        } catch {
          // ignore parse errors
        }
      }

      ws.onerror = () => {
        ws.close()
      }

      ws.onclose = () => {
        // Reconnect after 3s
        setTimeout(connect, 3000)
      }
    }

    connect()

    return () => {
      wsRef.current?.close()
    }
  }, [])

  return coins
}
