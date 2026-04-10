"use client"

import { useState, useEffect, useCallback } from "react"
import { useWeb3 } from "@/context/web3-context"
import { Button } from "@/components/ui/button"
import { TransactionStatus, type TransactionState } from "@/components/transaction-status"
import { 
  Coins, 
  Wallet, 
  Check, 
  Loader2, 
  AlertTriangle, 
  Clock,
  Sparkles,
  RefreshCw
} from "lucide-react"
import { ethers } from "ethers"
import { isContractConfigured, TOKEN_CONTRACT_ADDRESS } from "@/lib/contracts"

export function TokenFaucet() {
  const { 
    account, 
    isConnected, 
    tokenContract, 
    tokenBalance,
    refreshTokenBalance,
    isCorrectNetwork,
    switchToHardhat,
    connectWallet,
    networkName,
    isMockMode,
  } = useWeb3()

  const [txState, setTxState] = useState<TransactionState>("idle")
  const [txHash, setTxHash] = useState<string>()
  const [isClaiming, setIsClaiming] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string>("")
  const [canClaim, setCanClaim] = useState(true)
  const [timeUntilClaim, setTimeUntilClaim] = useState(0)
  const [faucetAmount, setFaucetAmount] = useState("100")

  const contractConfigured = isContractConfigured(TOKEN_CONTRACT_ADDRESS)

  // Check if user can claim from faucet
  const checkFaucetStatus = useCallback(async () => {
    if (!tokenContract || !account || isMockMode) {
      setCanClaim(true)
      setTimeUntilClaim(0)
      return
    }

    try {
      const [canClaimResult, timeUntil] = await tokenContract.canClaimFaucet(account)
      setCanClaim(canClaimResult)
      setTimeUntilClaim(Number(timeUntil))

      // Get faucet amount
      try {
        const amount = await tokenContract.FAUCET_AMOUNT()
        setFaucetAmount(ethers.formatEther(amount))
      } catch {
        setFaucetAmount("100")
      }
    } catch (error) {
      console.error("Error checking faucet status:", error)
      setCanClaim(true)
    }
  }, [tokenContract, account, isMockMode])

  // Check faucet status on mount and when account changes
  useEffect(() => {
    checkFaucetStatus()
  }, [checkFaucetStatus])

  // Countdown timer for cooldown
  useEffect(() => {
    if (timeUntilClaim > 0) {
      const interval = setInterval(() => {
        setTimeUntilClaim(prev => {
          if (prev <= 1) {
            setCanClaim(true)
            return 0
          }
          return prev - 1
        })
      }, 1000)
      return () => clearInterval(interval)
    }
  }, [timeUntilClaim])

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const handleClaimTokens = async () => {
    setErrorMessage("")
    setTxHash(undefined)

    // Check wallet connection
    if (!isConnected) {
      setErrorMessage("Please connect your wallet first")
      return
    }

    // Check network
    if (!isCorrectNetwork) {
      setErrorMessage("Please switch to Hardhat network")
      return
    }

    // Check if can claim
    if (!canClaim && contractConfigured) {
      setErrorMessage(`Please wait ${formatTime(timeUntilClaim)} before claiming again`)
      return
    }

    // Check contract configuration
    if (!contractConfigured || !tokenContract) {
      // Demo mode - simulate claiming with MetaMask-like flow
      setIsClaiming(true)
      setTxState("waiting")
      
      // Simulate MetaMask popup delay
      await new Promise((r) => setTimeout(r, 1500))
      
      setTxState("pending")
      const mockTxHash = "0x" + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join("")
      setTxHash(mockTxHash)
      
      // Simulate block confirmation
      await new Promise((r) => setTimeout(r, 2000))
      
      setTxState("success")
      setIsClaiming(false)
      
      // Simulate cooldown in demo mode
      setCanClaim(false)
      setTimeUntilClaim(60) // 1 minute cooldown in demo
      return
    }

    // Real blockchain claim with MetaMask confirmation
    try {
      setIsClaiming(true)
      setTxState("waiting")

      // This will trigger MetaMask popup for transaction confirmation
      const tx = await tokenContract.claimFaucet()
      
      // Transaction submitted - MetaMask confirmed
      setTxHash(tx.hash)
      setTxState("pending")

      // Wait for blockchain confirmation
      const receipt = await tx.wait()
      
      // Check if transaction was successful
      if (receipt.status === 1) {
        setTxState("success")
        
        // Refresh token balance
        await refreshTokenBalance()
        
        // Update faucet status
        await checkFaucetStatus()
      } else {
        setTxState("failed")
        setErrorMessage("Transaction failed on blockchain")
      }
    } catch (error: unknown) {
      console.error("Claim error:", error)
      setTxState("failed")
      
      // Handle specific MetaMask errors
      const err = error as { code?: number | string; message?: string; reason?: string }
      if (err.code === 4001 || err.code === "ACTION_REJECTED") {
        setErrorMessage("Transaction rejected by user")
      } else if (err.code === -32603) {
        setErrorMessage("Internal JSON-RPC error. Make sure Hardhat node is running.")
      } else if (err.reason?.includes("Must wait")) {
        setErrorMessage("You must wait before claiming again")
        await checkFaucetStatus()
      } else {
        setErrorMessage(err.message || "Failed to claim tokens")
      }
    } finally {
      setIsClaiming(false)
    }
  }

  const resetState = () => {
    setTxState("idle")
    setTxHash(undefined)
    setErrorMessage("")
  }

  return (
    <div className="glass-card rounded-2xl p-6 neon-glow-cyan">
      <h2 className="mb-4 flex items-center gap-2 text-xl font-bold">
        <Coins className="h-6 w-6 text-primary" />
        Token Faucet
      </h2>
      
      <p className="mb-4 text-sm text-muted-foreground">
        Claim free BTK tokens for testing. Tokens are used for in-game actions.
      </p>

      {/* Current Balance */}
      <div className="mb-4 rounded-xl border border-primary/30 bg-primary/10 p-4">
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Your Balance</span>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={refreshTokenBalance}
            className="h-6 w-6 p-0"
          >
            <RefreshCw className="h-3 w-3" />
          </Button>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-bold text-primary neon-text-cyan">
            {parseFloat(tokenBalance).toFixed(0)}
          </span>
          <span className="text-lg text-primary/70">BTK</span>
        </div>
      </div>

      {/* Claim Amount Info */}
      <div className="mb-4 flex items-center justify-between rounded-lg bg-muted/50 p-3">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-secondary" />
          <span className="text-sm">Claim Amount</span>
        </div>
        <span className="font-bold text-secondary">{faucetAmount} BTK</span>
      </div>

      {/* Connection Status */}
      {!isConnected && (
        <div className="mb-4 rounded-lg border border-accent/50 bg-accent/10 p-3">
          <div className="flex items-center gap-2 mb-2">
            <Wallet className="h-4 w-4 text-accent" />
            <span className="text-sm font-medium text-accent">Wallet Not Connected</span>
          </div>
          <Button onClick={connectWallet} size="sm" className="w-full gap-2">
            <Wallet className="h-4 w-4" />
            Connect Wallet
          </Button>
        </div>
      )}

      {/* Network Status */}
      {isConnected && !isCorrectNetwork && (
        <div className="mb-4 rounded-lg border border-accent/50 bg-accent/10 p-3">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="h-4 w-4 text-accent" />
            <span className="text-sm font-medium text-accent">{networkName}</span>
          </div>
          <Button onClick={switchToHardhat} size="sm" variant="outline" className="w-full gap-2 border-accent text-accent hover:bg-accent/20">
            <RefreshCw className="h-4 w-4" />
            Switch to Hardhat
          </Button>
        </div>
      )}

      {/* Cooldown Timer */}
      {!canClaim && timeUntilClaim > 0 && (
        <div className="mb-4 flex items-center justify-between rounded-lg border border-secondary/50 bg-secondary/10 p-3">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-secondary" />
            <span className="text-sm">Next claim available in</span>
          </div>
          <span className="font-mono font-bold text-secondary">{formatTime(timeUntilClaim)}</span>
        </div>
      )}

      {/* Error Message */}
      {errorMessage && (
        <div className="mb-4 flex items-center gap-2 rounded-lg border border-destructive/50 bg-destructive/10 p-3">
          <AlertTriangle className="h-5 w-5 flex-shrink-0 text-destructive" />
          <p className="text-sm text-destructive">{errorMessage}</p>
        </div>
      )}

      {/* Transaction Status */}
      <TransactionStatus state={txState} txHash={txHash} />

      {/* Success Message */}
      {txState === "success" && (
        <div className="mb-4 flex items-center gap-2 rounded-lg border border-neon-green/50 bg-neon-green/10 p-3">
          <Check className="h-5 w-5 text-neon-green" />
          <p className="text-sm text-neon-green">{faucetAmount} BTK tokens claimed successfully!</p>
        </div>
      )}

      {/* Claim Button */}
      {txState === "success" ? (
        <Button
          onClick={resetState}
          className="w-full gap-2 bg-gradient-to-r from-neon-green to-primary py-5 font-bold text-primary-foreground hover:opacity-90"
        >
          <Check className="h-5 w-5" />
          Done
        </Button>
      ) : (
        <Button
          onClick={handleClaimTokens}
          disabled={isClaiming || !isConnected || !isCorrectNetwork || (!canClaim && contractConfigured)}
          className="w-full gap-2 bg-gradient-to-r from-primary to-secondary py-5 font-bold text-primary-foreground hover:opacity-90 neon-glow-cyan"
        >
          {isClaiming ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              {txState === "waiting" ? "Confirm in MetaMask..." : "Claiming..."}
            </>
          ) : !canClaim && contractConfigured ? (
            <>
              <Clock className="h-5 w-5" />
              Cooldown Active
            </>
          ) : (
            <>
              <Coins className="h-5 w-5" />
              Claim {faucetAmount} BTK Tokens
            </>
          )}
        </Button>
      )}

      {/* Mode Indicator */}
      <div className="mt-4 flex items-center justify-center gap-2 text-xs text-muted-foreground">
        <div className={`h-2 w-2 rounded-full ${isMockMode || !contractConfigured ? "bg-secondary" : "bg-neon-green"}`} />
        {isMockMode || !contractConfigured ? "Demo Mode" : "Live Blockchain"}
      </div>

      {/* Wallet Address Confirmation */}
      {isConnected && account && (
        <div className="mt-4 rounded-lg bg-muted/30 p-3">
          <p className="text-xs text-muted-foreground mb-1">Claiming to wallet:</p>
          <p className="font-mono text-xs text-foreground break-all">{account}</p>
        </div>
      )}
    </div>
  )
}
