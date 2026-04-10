// Contract Addresses - Replace with your deployed contract addresses
export const BATTLE_CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_BATTLE_CONTRACT_ADDRESS || ""
export const TOKEN_CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_TOKEN_CONTRACT_ADDRESS || ""

// Zero address constant for comparison
export const ZERO_ADDRESS = "0x0000000000000000000000000000000000000000"

// Check if contracts are configured
export const isContractConfigured = (address: string): boolean => {
  return address !== "" && address !== ZERO_ADDRESS && address.startsWith("0x") && address.length === 42
}

// Check if an address is valid (not zero, not empty, proper format)
export const isValidAddress = (address: string): boolean => {
  return (
    typeof address === "string" &&
    address !== "" &&
    address !== ZERO_ADDRESS &&
    address.startsWith("0x") &&
    address.length === 42
  )
}

// Battle Contract ABI
export const BATTLE_CONTRACT_ABI = [
  // Card Management
  {
    inputs: [
      { internalType: "uint256", name: "attack", type: "uint256" },
      { internalType: "uint256", name: "defense", type: "uint256" },
    ],
    name: "mintCard",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [{ internalType: "address", name: "player", type: "address" }],
    name: "getPlayerCards",
    outputs: [{ internalType: "uint256[]", name: "", type: "uint256[]" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    name: "cards",
    outputs: [
      { internalType: "uint256", name: "id", type: "uint256" },
      { internalType: "uint256", name: "attack", type: "uint256" },
      { internalType: "uint256", name: "defense", type: "uint256" },
      { internalType: "uint256", name: "health", type: "uint256" },
      { internalType: "address", name: "owner", type: "address" },
    ],
    stateMutability: "view",
    type: "function",
  },

  // Game Management
  {
    inputs: [{ internalType: "uint256", name: "cardId", type: "uint256" }],
    name: "joinGame",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      { internalType: "uint256", name: "gameId", type: "uint256" },
      { internalType: "address", name: "opponent", type: "address" },
    ],
    name: "attack",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [{ internalType: "uint256", name: "gameId", type: "uint256" }],
    name: "getGameState",
    outputs: [
      { internalType: "address", name: "player1", type: "address" },
      { internalType: "address", name: "player2", type: "address" },
      { internalType: "uint256", name: "player1Health", type: "uint256" },
      { internalType: "uint256", name: "player2Health", type: "uint256" },
      { internalType: "address", name: "currentTurn", type: "address" },
      { internalType: "address", name: "winner", type: "address" },
      { internalType: "bool", name: "isActive", type: "bool" },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    name: "games",
    outputs: [
      { internalType: "uint256", name: "id", type: "uint256" },
      { internalType: "address", name: "player1", type: "address" },
      { internalType: "address", name: "player2", type: "address" },
      { internalType: "uint256", name: "player1CardId", type: "uint256" },
      { internalType: "uint256", name: "player2CardId", type: "uint256" },
      { internalType: "uint256", name: "player1Health", type: "uint256" },
      { internalType: "uint256", name: "player2Health", type: "uint256" },
      { internalType: "address", name: "currentTurn", type: "address" },
      { internalType: "address", name: "winner", type: "address" },
      { internalType: "bool", name: "isActive", type: "bool" },
    ],
    stateMutability: "view",
    type: "function",
  },

  // Events
  {
    anonymous: false,
    inputs: [
      { indexed: true, internalType: "uint256", name: "cardId", type: "uint256" },
      { indexed: true, internalType: "address", name: "owner", type: "address" },
      { indexed: false, internalType: "uint256", name: "attack", type: "uint256" },
      { indexed: false, internalType: "uint256", name: "defense", type: "uint256" },
    ],
    name: "CardMinted",
    type: "event",
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, internalType: "uint256", name: "gameId", type: "uint256" },
      { indexed: true, internalType: "address", name: "attacker", type: "address" },
      { indexed: true, internalType: "address", name: "defender", type: "address" },
      { indexed: false, internalType: "uint256", name: "damage", type: "uint256" },
    ],
    name: "AttackExecuted",
    type: "event",
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, internalType: "uint256", name: "gameId", type: "uint256" },
      { indexed: true, internalType: "address", name: "winner", type: "address" },
    ],
    name: "GameEnded",
    type: "event",
  },
]

// Token Contract ABI (ERC20 with Faucet)
export const TOKEN_CONTRACT_ABI = [
  {
    inputs: [{ internalType: "address", name: "account", type: "address" }],
    name: "balanceOf",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [
      { internalType: "address", name: "spender", type: "address" },
      { internalType: "uint256", name: "amount", type: "uint256" },
    ],
    name: "approve",
    outputs: [{ internalType: "bool", name: "", type: "bool" }],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      { internalType: "address", name: "owner", type: "address" },
      { internalType: "address", name: "spender", type: "address" },
    ],
    name: "allowance",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "symbol",
    outputs: [{ internalType: "string", name: "", type: "string" }],
    stateMutability: "view",
    type: "function",
  },
  // Faucet functions for claiming test tokens
  {
    inputs: [],
    name: "claimFaucet",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [{ internalType: "address", name: "user", type: "address" }],
    name: "canClaimFaucet",
    outputs: [
      { internalType: "bool", name: "canClaim", type: "bool" },
      { internalType: "uint256", name: "timeUntilClaim", type: "uint256" },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "FAUCET_AMOUNT",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  // Events
  {
    anonymous: false,
    inputs: [
      { indexed: true, internalType: "address", name: "user", type: "address" },
      { indexed: false, internalType: "uint256", name: "amount", type: "uint256" },
    ],
    name: "TokensClaimed",
    type: "event",
  },
]

// Attack cost in tokens
export const ATTACK_COST = 5

// Chain configuration - Hardhat is the primary network for local development
export const HARDHAT_CHAIN_ID = 31337
export const POLYGON_MUMBAI_CHAIN_ID = 80001

export const SUPPORTED_CHAINS: Record<number, {
  name: string
  rpcUrl: string
  explorerUrl: string
  symbol: string
  isTestnet: boolean
}> = {
  [HARDHAT_CHAIN_ID]: {
    name: "Hardhat Local",
    rpcUrl: "http://127.0.0.1:8545",
    explorerUrl: "",
    symbol: "ETH",
    isTestnet: true,
  },
  [POLYGON_MUMBAI_CHAIN_ID]: {
    name: "Polygon Mumbai",
    rpcUrl: "https://rpc-mumbai.maticvigil.com",
    explorerUrl: "https://mumbai.polygonscan.com",
    symbol: "MATIC",
    isTestnet: true,
  },
}

// Default to Hardhat network
export const DEFAULT_CHAIN_ID = HARDHAT_CHAIN_ID

export const formatAddress = (address: string): string => {
  if (!address || address.length < 10) return "0x0000...0000"
  return `${address.slice(0, 6)}...${address.slice(-4)}`
}

export const getExplorerUrl = (chainId: number, txHash: string): string => {
  const chain = SUPPORTED_CHAINS[chainId]
  if (chain && chain.explorerUrl) {
    return `${chain.explorerUrl}/tx/${txHash}`
  }
  // For Hardhat, return empty as there's no explorer
  return ""
}

export const isHardhatNetwork = (chainId: number): boolean => {
  return chainId === HARDHAT_CHAIN_ID
}

export const getNetworkName = (chainId: number | null): string => {
  if (!chainId) return "Not Connected"
  const chain = SUPPORTED_CHAINS[chainId]
  return chain?.name || `Unknown Network (${chainId})`
}

// Add Hardhat network to MetaMask
export const addHardhatNetwork = async (): Promise<boolean> => {
  if (typeof window === "undefined" || !window.ethereum) return false
  
  try {
    await window.ethereum.request({
      method: "wallet_addEthereumChain",
      params: [{
        chainId: `0x${HARDHAT_CHAIN_ID.toString(16)}`,
        chainName: "Hardhat Local",
        nativeCurrency: {
          name: "Ethereum",
          symbol: "ETH",
          decimals: 18,
        },
        rpcUrls: ["http://127.0.0.1:8545"],
      }],
    })
    return true
  } catch (error) {
    console.error("Failed to add Hardhat network:", error)
    return false
  }
}

// Switch to a specific network
export const switchNetwork = async (chainId: number): Promise<boolean> => {
  if (typeof window === "undefined" || !window.ethereum) return false
  
  try {
    await window.ethereum.request({
      method: "wallet_switchEthereumChain",
      params: [{ chainId: `0x${chainId.toString(16)}` }],
    })
    return true
  } catch (error: unknown) {
    // If the chain hasn't been added to MetaMask, add it
    if ((error as { code?: number })?.code === 4902 && chainId === HARDHAT_CHAIN_ID) {
      return await addHardhatNetwork()
    }
    console.error("Failed to switch network:", error)
    return false
  }
}
