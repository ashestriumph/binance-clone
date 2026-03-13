import { createContext, useContext, useState, ReactNode } from 'react'

export type WalletStatus = 'disconnected' | 'connecting' | 'connected'

export interface Transaction {
  hash: string
  from: string
  to: string
  amount: number
  token: string
  timestamp: Date
  status: 'pending' | 'confirmed' | 'failed'
  fee: number
}

interface WalletContextType {
  status: WalletStatus
  address: string | null
  usdtBalance: number
  transactions: Transaction[]
  connect: (walletType: string) => Promise<void>
  disconnect: () => void
  sendTransfer: (to: string, amount: number) => Promise<Transaction>
  showConnectModal: boolean
  setShowConnectModal: (v: boolean) => void
  showTransferModal: boolean
  setShowTransferModal: (v: boolean) => void
}

const WalletContext = createContext<WalletContextType | null>(null)

// Generate a realistic-looking Ethereum address
function generateAddress(): string {
  const chars = '0123456789abcdef'
  let addr = '0x'
  for (let i = 0; i < 40; i++) {
    addr += chars[Math.floor(Math.random() * chars.length)]
  }
  return addr
}

function generateTxHash(): string {
  const chars = '0123456789abcdef'
  let hash = '0x'
  for (let i = 0; i < 64; i++) {
    hash += chars[Math.floor(Math.random() * chars.length)]
  }
  return hash
}

export function WalletProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<WalletStatus>('disconnected')
  const [address, setAddress] = useState<string | null>(null)
  const [usdtBalance, setUsdtBalance] = useState(2103.12)
  const [transactions, setTransactions] = useState<Transaction[]>([
    {
      hash: '0x3550435b8f2a1c9d4e7f0b2a8c1d5e9f3a7b2c6d0e4f8a1b5c9d3e7f0a2b4c6',
      from: '0x4e9ce36e442e55ecd9025b9a6e0d88485d628a9',
      to: 'THbFXqnMBpohBzwsRPqdqZJkLTmx6JfvXm',
      amount: 2104,
      token: 'USDT',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2),
      status: 'confirmed',
      fee: 1.00,
    },
    {
      hash: '0x35014f2e7a3b8c5d9e1f4a2b6c0d4e8f2a6b0c4d8e2f6a0b4c8d2e6f0a4b8c2',
      from: '0x4e9ce36e442e55ecd9025b9a6e0d88485d628a9',
      to: 'THbFXqnMBpohBzwsRPqdqZJkLTmx6JfvXm',
      amount: 2105,
      token: 'USDT',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 8),
      status: 'confirmed',
      fee: 1.00,
    },
  ])
  const [showConnectModal, setShowConnectModal] = useState(false)
  const [showTransferModal, setShowTransferModal] = useState(false)

  const connect = async (walletType: string) => {
    setStatus('connecting')
    // Simulate connection delay
    await new Promise((res) => setTimeout(res, 1800))
    const addr = generateAddress()
    setAddress(addr)
    setStatus('connected')
    console.log(`Connected with ${walletType}:`, addr)
  }

  const disconnect = () => {
    setAddress(null)
    setStatus('disconnected')
    setTransactions([])
  }

  const sendTransfer = async (to: string, amount: number): Promise<Transaction> => {
    const fee = parseFloat((amount * 0.001 + 1.5).toFixed(2)) // 0.1% + 1.5 USDT flat fee
    const tx: Transaction = {
      hash: generateTxHash(),
      from: address!,
      to,
      amount,
      token: 'USDT',
      timestamp: new Date(),
      status: 'pending',
      fee,
    }

    setTransactions((prev) => [tx, ...prev])

    // Simulate blockchain confirmation
    await new Promise((res) => setTimeout(res, 2500))

    const confirmed = { ...tx, status: 'confirmed' as const }
    setTransactions((prev) =>
      prev.map((t) => (t.hash === tx.hash ? confirmed : t))
    )
    setUsdtBalance((prev) => prev - amount - fee)

    return confirmed
  }

  return (
    <WalletContext.Provider
      value={{
        status,
        address,
        usdtBalance,
        transactions,
        connect,
        disconnect,
        sendTransfer,
        showConnectModal,
        setShowConnectModal,
        showTransferModal,
        setShowTransferModal,
      }}
    >
      {children}
    </WalletContext.Provider>
  )
}

export function useWallet() {
  const ctx = useContext(WalletContext)
  if (!ctx) throw new Error('useWallet must be used inside WalletProvider')
  return ctx
}
