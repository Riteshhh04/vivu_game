"use client"

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react"
import { ethers } from "ethers"
import { 
  BATTLE_CONTRACT_ABI, 
  BATTLE_CONTRACT_ADDRESS, 
  TOKEN_CONTRACT_ABI, 
  TOKEN_CONTRACT_ADDRESS,
  isContractConfigured,
  SUPPORTED_CHAINS,
  getNetworkName,
  switchNetwork,
  HARDHAT_CHAIN_ID,
} from "@/lib/contracts"

interface NFTCard {
  id: number
  attack: number
  defense: number
  health: number
  rarity: "Common" | "Rare" | "Epic" | "Legendary"
}

interface Web3ContextType {
  account: string | null
  chainId: number | null
  isConnected: boolean
  isConnecting: boolean
  provider: ethers.BrowserProvider | null
  signer: ethers.Signer | null
  battleContract: ethers.Contract | null
  tokenContract: ethers.Contract | null
  tokenBalance: string
  userCards: NFTCard[]
  connectWallet: () => Promise<void>
  disconnectWallet: () => void
  refreshCards: () => Promise<void>
  refreshTokenBalance: () => Promise<void>
  networkName: string
  isMockMode: boolean
  isCorrectNetwork: boolean
  switchToHardhat: () => Promise<boolean>
}

const Web3Context = createContext<Web3ContextType | undefined>(undefined)

export function Web3Provider({ children }: { children: ReactNode }) {
  const [account, setAccount] = useState<string | null>(null)
  const [chainId, setChainId] = useState<number | null>(null)
  const [isConnecting, setIsConnecting] = useState(false)
  const [provider, setProvider] = useState<ethers.BrowserProvider | null>(null)
  const [signer, setSigner] = useState<ethers.Signer | null>(null)
  const [battleContract, setBattleContract] = useState<ethers.Contract | null>(null)
  const [tokenContract, setTokenContract] = useState<ethers.Contract | null>(null)
  const [tokenBalance, setTokenBalance] = useState("0")
  const [userCards, setUserCards] = useState<NFTCard[]>([])
  const [isMockMode, setIsMockMode] = useState(false)

  const isConnected = !!account
  const isCorrectNetwork = chainId !== null && chainId in SUPPORTED_CHAINS
  const networkName = getNetworkName(chainId)

  const switchToHardhat = async (): Promise<boolean> => {
    return await switchNetwork(HARDHAT_CHAIN_ID)
  }

  const getRarity = (attack: number, defense: number): NFTCard["rarity"] => {
    const total = attack + defense
    if (total >= 180) return "Legendary"
    if (total >= 140) return "Epic"
    if (total >= 100) return "Rare"
    return "Common"
  }

  const refreshTokenBalance = useCallback(async () => {
    if (!tokenContract || !account) {
      // Don't set mock balance - show 0 until real balance is fetched
      if (isMockMode) {
        setTokenBalance("100") // Only show mock in actual mock mode
      }
      return
    }
    try {
      const balance = await tokenContract.balanceOf(account)
      setTokenBalance(ethers.formatEther(balance))
    } catch (error) {
      console.error("Error fetching token balance:", error)
      // Don't auto-switch to mock mode on error, just keep showing 0
      // This way users know they need to claim tokens
      setTokenBalance("0")
    }
  }, [tokenContract, account, isMockMode])

  const refreshCards = useCallback(async () => {
    if (!battleContract || !account || isMockMode) {
      // Mock cards for demo mode
      setUserCards([
        { id: 1, attack: 75, defense: 50, health: 100, rarity: "Rare" },
        { id: 2, attack: 90, defense: 80, health: 100, rarity: "Epic" },
      ])
      return
    }
    try {
      const cardIds = await battleContract.getPlayerCards(account)
      const cards: NFTCard[] = []
      for (const id of cardIds) {
        const card = await battleContract.cards(id)
        cards.push({
          id: Number(id),
          attack: Number(card.attack),
          defense: Number(card.defense),
          health: Number(card.health),
          rarity: getRarity(Number(card.attack), Number(card.defense)),
        })
      }
      setUserCards(cards)
    } catch (error) {
      console.error("Error fetching cards:", error)
      // Mock cards for demo when contract not available
      setUserCards([
        { id: 1, attack: 75, defense: 50, health: 100, rarity: "Rare" },
        { id: 2, attack: 90, defense: 80, health: 100, rarity: "Epic" },
      ])
      setIsMockMode(true)
    }
  }, [battleContract, account, isMockMode])

  const initializeContracts = useCallback(async (signer: ethers.Signer) => {
    // Check if contracts are properly configured
    const battleConfigured = isContractConfigured(BATTLE_CONTRACT_ADDRESS)
    const tokenConfigured = isContractConfigured(TOKEN_CONTRACT_ADDRESS)
    
    if (!battleConfigured || !tokenConfigured) {
      console.log("Contracts not configured, running in demo mode. Please deploy contracts and set env variables.")
      setIsMockMode(true)
      return null
    }
    
    try {
      const battle = new ethers.Contract(BATTLE_CONTRACT_ADDRESS, BATTLE_CONTRACT_ABI, signer)
      const token = new ethers.Contract(TOKEN_CONTRACT_ADDRESS, TOKEN_CONTRACT_ABI, signer)
      setBattleContract(battle)
      setTokenContract(token)
      setIsMockMode(false)
      return { battle, token }
    } catch (error) {
      console.error("Error initializing contracts:", error)
      setIsMockMode(true)
      return null
    }
  }, [])

  const connectWallet = async () => {
    if (typeof window === "undefined" || !window.ethereum) {
      alert("Please install MetaMask to use this app!")
      setIsMockMode(true)
      return
    }

    setIsConnecting(true)
    try {
      const browserProvider = new ethers.BrowserProvider(window.ethereum)
      const accounts = await browserProvider.send("eth_requestAccounts", [])
      const network = await browserProvider.getNetwork()
      const walletSigner = await browserProvider.getSigner()

      setProvider(browserProvider)
      setSigner(walletSigner)
      setAccount(accounts[0])
      setChainId(Number(network.chainId))

      await initializeContracts(walletSigner)
      setIsMockMode(false)
    } catch (error) {
      console.error("Error connecting wallet:", error)
      setIsMockMode(true)
    } finally {
      setIsConnecting(false)
    }
  }

  const disconnectWallet = () => {
    setAccount(null)
    setChainId(null)
    setProvider(null)
    setSigner(null)
    setBattleContract(null)
    setTokenContract(null)
    setTokenBalance("0")
    setUserCards([])
  }

  // Listen for account and chain changes
  useEffect(() => {
    if (typeof window === "undefined" || !window.ethereum) return

    const handleAccountsChanged = (accounts: string[]) => {
      if (accounts.length === 0) {
        disconnectWallet()
      } else {
        setAccount(accounts[0])
      }
    }

    const handleChainChanged = (chainIdHex: string) => {
      setChainId(parseInt(chainIdHex, 16))
      window.location.reload()
    }

    window.ethereum.on("accountsChanged", handleAccountsChanged)
    window.ethereum.on("chainChanged", handleChainChanged)

    return () => {
      window.ethereum?.removeListener("accountsChanged", handleAccountsChanged)
      window.ethereum?.removeListener("chainChanged", handleChainChanged)
    }
  }, [])

  // Refresh data when contracts are initialized
  useEffect(() => {
    if (battleContract && account) {
      refreshCards()
    }
  }, [battleContract, account, refreshCards])

  useEffect(() => {
    if (tokenContract && account) {
      refreshTokenBalance()
    }
  }, [tokenContract, account, refreshTokenBalance])

  return (
    <Web3Context.Provider
      value={{
        account,
        chainId,
        isConnected,
        isConnecting,
        provider,
        signer,
        battleContract,
        tokenContract,
        tokenBalance,
        userCards,
        connectWallet,
        disconnectWallet,
        refreshCards,
        refreshTokenBalance,
        networkName,
        isMockMode,
        isCorrectNetwork,
        switchToHardhat,
      }}
    >
      {children}
    </Web3Context.Provider>
  )
}

export function useWeb3() {
  const context = useContext(Web3Context)
  if (context === undefined) {
    throw new Error("useWeb3 must be used within a Web3Provider")
  }
  return context
}

// Extend window for ethereum
declare global {
  interface Window {
    ethereum?: {
      request: (args: { method: string; params?: unknown[] }) => Promise<unknown>
      on: (event: string, handler: (...args: unknown[]) => void) => void
      removeListener: (event: string, handler: (...args: unknown[]) => void) => void
    }
  }
}
