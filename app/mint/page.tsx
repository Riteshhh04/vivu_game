"use client"

import { useState } from "react"
import { useWeb3 } from "@/context/web3-context"
import { NFTCard } from "@/components/nft-card"
import { TokenFaucet } from "@/components/token-faucet"
import { TransactionStatus, type TransactionState } from "@/components/transaction-status"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { Sparkles, Sword, Shield, AlertTriangle, Wallet, RefreshCw, Check, Loader2 } from "lucide-react"
import { isContractConfigured, BATTLE_CONTRACT_ADDRESS } from "@/lib/contracts"

export default function MintPage() {
  const { 
    account, 
    isConnected, 
    battleContract, 
    userCards, 
    refreshCards, 
    isMockMode,
    isCorrectNetwork,
    switchToHardhat,
    connectWallet,
    networkName,
  } = useWeb3()

  const [attack, setAttack] = useState(50)
  const [defense, setDefense] = useState(50)
  const [txState, setTxState] = useState<TransactionState>("idle")
  const [txHash, setTxHash] = useState<string>()
  const [isMinting, setIsMinting] = useState(false)
  const [mintedCardId, setMintedCardId] = useState<number | null>(null)
  const [errorMessage, setErrorMessage] = useState<string>("")

  const getRarity = (attack: number, defense: number) => {
    const total = attack + defense
    if (total >= 180) return "Legendary"
    if (total >= 140) return "Epic"
    if (total >= 100) return "Rare"
    return "Common"
  }

  const contractConfigured = isContractConfigured(BATTLE_CONTRACT_ADDRESS)

  const handleMint = async () => {
    setErrorMessage("")
    setMintedCardId(null)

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

    // Check contract configuration
    if (!contractConfigured || !battleContract) {
      // Demo mode - simulate minting with MetaMask-like flow
      setIsMinting(true)
      setTxState("waiting")
      
      // Simulate MetaMask popup delay
      await new Promise((r) => setTimeout(r, 1500))
      
      setTxState("pending")
      const mockTxHash = "0x" + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join("")
      setTxHash(mockTxHash)
      
      // Simulate block confirmation
      await new Promise((r) => setTimeout(r, 2500))
      
      setTxState("success")
      setMintedCardId(Math.floor(Math.random() * 1000) + 1)
      setIsMinting(false)
      return
    }

    // Real blockchain minting with MetaMask confirmation
    try {
      setIsMinting(true)
      setTxState("waiting")

      // This will trigger MetaMask popup for transaction confirmation
      const tx = await battleContract.mintCard(attack, defense)
      
      // Transaction submitted - MetaMask confirmed
      setTxHash(tx.hash)
      setTxState("pending")

      // Wait for blockchain confirmation
      const receipt = await tx.wait()
      
      // Check if transaction was successful
      if (receipt.status === 1) {
        setTxState("success")
        
        // Try to get the minted card ID from events
        const mintEvent = receipt.logs.find((log: { fragment?: { name: string } }) => 
          log.fragment?.name === "CardMinted"
        )
        if (mintEvent && mintEvent.args) {
          setMintedCardId(Number(mintEvent.args[0]))
        }
        
        // Refresh user cards
        await refreshCards()
      } else {
        setTxState("failed")
        setErrorMessage("Transaction failed on blockchain")
      }
    } catch (error: unknown) {
      console.error("Mint error:", error)
      setTxState("failed")
      
      // Handle specific MetaMask errors
      const err = error as { code?: number | string; message?: string }
      if (err.code === 4001 || err.code === "ACTION_REJECTED") {
        setErrorMessage("Transaction rejected by user")
      } else if (err.code === -32603) {
        setErrorMessage("Internal JSON-RPC error. Make sure Hardhat node is running.")
      } else {
        setErrorMessage(err.message || "Failed to mint card")
      }
    } finally {
      setIsMinting(false)
    }
  }

  const resetMintState = () => {
    setTxState("idle")
    setTxHash(undefined)
    setMintedCardId(null)
    setErrorMessage("")
  }

  const previewRarity = getRarity(attack, defense)

  return (
    <div className="min-h-screen py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold neon-text-cyan">Mint NFT Cards</h1>
          <p className="mt-2 text-muted-foreground">Create your unique battle cards on the blockchain</p>
        </div>

        {/* Connection Status Cards */}
        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {/* Wallet Status */}
          <div className={`rounded-xl border p-4 ${isConnected ? "border-neon-green/50 bg-neon-green/10" : "border-accent/50 bg-accent/10"}`}>
            <div className="flex items-center gap-3">
              <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${isConnected ? "bg-neon-green/20" : "bg-accent/20"}`}>
                <Wallet className={`h-5 w-5 ${isConnected ? "text-neon-green" : "text-accent"}`} />
              </div>
              <div>
                <p className={`font-medium ${isConnected ? "text-neon-green" : "text-accent"}`}>
                  {isConnected ? "Wallet Connected" : "Wallet Not Connected"}
                </p>
                <p className="text-sm text-muted-foreground">
                  {isConnected ? `${account?.slice(0, 6)}...${account?.slice(-4)}` : "Connect to mint cards"}
                </p>
              </div>
            </div>
            {!isConnected && (
              <Button onClick={connectWallet} size="sm" className="mt-3 w-full gap-2">
                <Wallet className="h-4 w-4" />
                Connect Wallet
              </Button>
            )}
          </div>

          {/* Network Status */}
          <div className={`rounded-xl border p-4 ${isCorrectNetwork ? "border-neon-green/50 bg-neon-green/10" : "border-accent/50 bg-accent/10"}`}>
            <div className="flex items-center gap-3">
              <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${isCorrectNetwork ? "bg-neon-green/20" : "bg-accent/20"}`}>
                {isCorrectNetwork ? (
                  <Check className="h-5 w-5 text-neon-green" />
                ) : (
                  <AlertTriangle className="h-5 w-5 text-accent" />
                )}
              </div>
              <div>
                <p className={`font-medium ${isCorrectNetwork ? "text-neon-green" : "text-accent"}`}>
                  {networkName}
                </p>
                <p className="text-sm text-muted-foreground">
                  {isCorrectNetwork ? "Ready for transactions" : "Switch to Hardhat"}
                </p>
              </div>
            </div>
            {isConnected && !isCorrectNetwork && (
              <Button onClick={switchToHardhat} size="sm" variant="outline" className="mt-3 w-full gap-2 border-accent text-accent hover:bg-accent/20">
                <RefreshCw className="h-4 w-4" />
                Switch to Hardhat
              </Button>
            )}
          </div>

          {/* Contract Status */}
          <div className={`rounded-xl border p-4 ${contractConfigured ? "border-neon-green/50 bg-neon-green/10" : "border-secondary/50 bg-secondary/10"}`}>
            <div className="flex items-center gap-3">
              <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${contractConfigured ? "bg-neon-green/20" : "bg-secondary/20"}`}>
                {contractConfigured ? (
                  <Check className="h-5 w-5 text-neon-green" />
                ) : (
                  <Sparkles className="h-5 w-5 text-secondary" />
                )}
              </div>
              <div>
                <p className={`font-medium ${contractConfigured ? "text-neon-green" : "text-secondary"}`}>
                  {contractConfigured ? "Contract Ready" : "Demo Mode"}
                </p>
                <p className="text-sm text-muted-foreground">
                  {contractConfigured ? "Real blockchain transactions" : "Simulated transactions"}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-2">
          {/* Minting Form */}
          <div className="glass-card rounded-2xl p-6 neon-glow-purple">
            <h2 className="mb-6 flex items-center gap-2 text-2xl font-bold">
              <Sparkles className="h-6 w-6 text-secondary" />
              Create Card
            </h2>

            <div className="space-y-6">
              {/* Attack Slider */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="flex items-center gap-2 text-base">
                    <Sword className="h-4 w-4 text-destructive" />
                    Attack Power
                  </Label>
                  <span className="rounded-lg bg-destructive/20 px-3 py-1 font-bold text-destructive">{attack}</span>
                </div>
                <Slider
                  value={[attack]}
                  onValueChange={(v) => setAttack(v[0])}
                  min={10}
                  max={100}
                  step={1}
                  className="py-4"
                  disabled={isMinting}
                />
                <Input
                  type="number"
                  value={attack}
                  onChange={(e) => setAttack(Math.max(10, Math.min(100, Number(e.target.value))))}
                  min={10}
                  max={100}
                  className="bg-background/50"
                  disabled={isMinting}
                />
              </div>

              {/* Defense Slider */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="flex items-center gap-2 text-base">
                    <Shield className="h-4 w-4 text-primary" />
                    Defense Power
                  </Label>
                  <span className="rounded-lg bg-primary/20 px-3 py-1 font-bold text-primary">{defense}</span>
                </div>
                <Slider
                  value={[defense]}
                  onValueChange={(v) => setDefense(v[0])}
                  min={10}
                  max={100}
                  step={1}
                  className="py-4"
                  disabled={isMinting}
                />
                <Input
                  type="number"
                  value={defense}
                  onChange={(e) => setDefense(Math.max(10, Math.min(100, Number(e.target.value))))}
                  min={10}
                  max={100}
                  className="bg-background/50"
                  disabled={isMinting}
                />
              </div>

              {/* Rarity Preview */}
              <div className="rounded-xl border border-border bg-background/50 p-4">
                <p className="mb-2 text-sm text-muted-foreground">Predicted Rarity</p>
                <div className="flex items-center justify-between">
                  <span
                    className={`text-lg font-bold ${
                      previewRarity === "Legendary"
                        ? "text-accent neon-text-pink"
                        : previewRarity === "Epic"
                          ? "text-secondary neon-text-purple"
                          : previewRarity === "Rare"
                            ? "text-primary neon-text-cyan"
                            : "text-muted-foreground"
                    }`}
                  >
                    {previewRarity}
                  </span>
                  <span className="text-sm text-muted-foreground">Total: {attack + defense}</span>
                </div>
              </div>

              {/* Error Message */}
              {errorMessage && (
                <div className="flex items-center gap-2 rounded-lg border border-destructive/50 bg-destructive/10 p-3">
                  <AlertTriangle className="h-5 w-5 text-destructive" />
                  <p className="text-sm text-destructive">{errorMessage}</p>
                </div>
              )}

              {/* Transaction Status */}
              <TransactionStatus state={txState} txHash={txHash} />

              {/* Success Message */}
              {txState === "success" && mintedCardId && (
                <div className="flex items-center gap-2 rounded-lg border border-neon-green/50 bg-neon-green/10 p-3">
                  <Check className="h-5 w-5 text-neon-green" />
                  <p className="text-sm text-neon-green">Card #{mintedCardId} minted successfully!</p>
                </div>
              )}

              {/* Mint Button */}
              {txState === "success" ? (
                <Button
                  onClick={resetMintState}
                  className="w-full gap-2 bg-gradient-to-r from-neon-green to-primary py-6 text-lg font-bold text-primary-foreground hover:opacity-90"
                >
                  <Sparkles className="h-5 w-5" />
                  Mint Another Card
                </Button>
              ) : (
                <Button
                  onClick={handleMint}
                  disabled={isMinting}
                  className="w-full gap-2 bg-gradient-to-r from-secondary to-accent py-6 text-lg font-bold text-secondary-foreground hover:opacity-90 neon-glow-purple"
                >
                  {isMinting ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      {txState === "waiting" ? "Confirm in MetaMask..." : "Minting..."}
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-5 w-5" />
                      Mint NFT Card
                    </>
                  )}
                </Button>
              )}

              {/* Mode Indicator */}
              <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
                <div className={`h-2 w-2 rounded-full ${isMockMode || !contractConfigured ? "bg-secondary" : "bg-neon-green"}`} />
                {isMockMode || !contractConfigured ? "Demo Mode - Transactions Simulated" : "Live Mode - Real Blockchain"}
              </div>
            </div>
          </div>

          {/* Card Preview */}
          <div className="flex flex-col items-center justify-center">
            <h3 className="mb-4 text-lg font-medium text-muted-foreground">Preview</h3>
            <div className="float-animation">
              <NFTCard id={mintedCardId || 0} attack={attack} defense={defense} health={100} rarity={previewRarity} showHealth={false} />
            </div>
            
            {/* Minting Steps Guide */}
            <div className="mt-8 w-full max-w-sm">
              <h4 className="mb-3 text-sm font-medium text-muted-foreground">Minting Process</h4>
              <div className="space-y-2">
                <div className={`flex items-center gap-3 rounded-lg p-2 ${txState !== "idle" ? "bg-neon-green/10" : "bg-muted/50"}`}>
                  <div className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${txState !== "idle" ? "bg-neon-green text-background" : "bg-muted-foreground/30 text-muted-foreground"}`}>1</div>
                  <span className={`text-sm ${txState !== "idle" ? "text-foreground" : "text-muted-foreground"}`}>Click Mint Button</span>
                </div>
                <div className={`flex items-center gap-3 rounded-lg p-2 ${txState === "waiting" || txState === "pending" || txState === "success" ? "bg-neon-green/10" : "bg-muted/50"}`}>
                  <div className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${txState === "waiting" || txState === "pending" || txState === "success" ? "bg-neon-green text-background" : "bg-muted-foreground/30 text-muted-foreground"}`}>2</div>
                  <span className={`text-sm ${txState === "waiting" || txState === "pending" || txState === "success" ? "text-foreground" : "text-muted-foreground"}`}>Confirm in MetaMask</span>
                </div>
                <div className={`flex items-center gap-3 rounded-lg p-2 ${txState === "pending" || txState === "success" ? "bg-neon-green/10" : "bg-muted/50"}`}>
                  <div className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${txState === "pending" || txState === "success" ? "bg-neon-green text-background" : "bg-muted-foreground/30 text-muted-foreground"}`}>3</div>
                  <span className={`text-sm ${txState === "pending" || txState === "success" ? "text-foreground" : "text-muted-foreground"}`}>Wait for Confirmation</span>
                </div>
                <div className={`flex items-center gap-3 rounded-lg p-2 ${txState === "success" ? "bg-neon-green/10" : "bg-muted/50"}`}>
                  <div className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${txState === "success" ? "bg-neon-green text-background" : "bg-muted-foreground/30 text-muted-foreground"}`}>4</div>
                  <span className={`text-sm ${txState === "success" ? "text-foreground" : "text-muted-foreground"}`}>Card Minted!</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Token Faucet Section */}
        <div className="mt-16">
          <div className="mb-6 text-center">
            <h2 className="text-2xl font-bold neon-text-cyan">Need Tokens?</h2>
            <p className="mt-2 text-muted-foreground">Claim free BTK tokens to use in the game</p>
          </div>
          <div className="mx-auto max-w-md">
            <TokenFaucet />
          </div>
        </div>

        {/* User's Cards */}
        <div className="mt-16">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-2xl font-bold neon-text-purple">Your Collection</h2>
            {isConnected && (
              <Button onClick={refreshCards} variant="outline" size="sm" className="gap-2">
                <RefreshCw className="h-4 w-4" />
                Refresh
              </Button>
            )}
          </div>

          {!isConnected ? (
            <div className="rounded-xl border border-border bg-card/50 p-8 text-center">
              <Wallet className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
              <p className="text-muted-foreground">Connect your wallet to view your cards</p>
            </div>
          ) : userCards.length === 0 ? (
            <div className="rounded-xl border border-border bg-card/50 p-8 text-center">
              <Sparkles className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
              <p className="text-muted-foreground">No cards yet. Mint your first card above!</p>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {userCards.map((card) => (
                <NFTCard key={card.id} {...card} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
