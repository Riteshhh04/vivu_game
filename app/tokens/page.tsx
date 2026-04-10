"use client"

import { useWeb3 } from "@/context/web3-context"
import { TokenFaucet } from "@/components/token-faucet"
import { Button } from "@/components/ui/button"
import { 
  Coins, 
  Wallet, 
  ArrowRight, 
  Info,
  Zap,
  Shield,
  Sword
} from "lucide-react"
import Link from "next/link"

export default function TokensPage() {
  const { 
    account, 
    isConnected, 
    tokenBalance,
    connectWallet,
  } = useWeb3()

  return (
    <div className="min-h-screen py-8">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold neon-text-cyan">Battle Tokens</h1>
          <p className="mt-2 text-muted-foreground">
            Claim BTK tokens to power your battles and in-game actions
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-2">
          {/* Token Faucet */}
          <TokenFaucet />

          {/* Token Info */}
          <div className="space-y-6">
            {/* What are BTK Tokens */}
            <div className="glass-card rounded-2xl p-6">
              <h2 className="mb-4 flex items-center gap-2 text-xl font-bold">
                <Info className="h-5 w-5 text-secondary" />
                What are BTK Tokens?
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Battle Tokens (BTK) are the in-game currency used for various actions 
                in the NFT Battle Arena. They are ERC-20 tokens on the blockchain.
              </p>
            </div>

            {/* Token Uses */}
            <div className="glass-card rounded-2xl p-6">
              <h2 className="mb-4 text-lg font-bold">Token Uses</h2>
              <div className="space-y-3">
                <div className="flex items-start gap-3 rounded-lg bg-destructive/10 p-3">
                  <Sword className="mt-0.5 h-5 w-5 flex-shrink-0 text-destructive" />
                  <div>
                    <p className="font-medium text-destructive">Attack Actions</p>
                    <p className="text-xs text-muted-foreground">Spend 5 BTK per attack in battle</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 rounded-lg bg-primary/10 p-3">
                  <Shield className="mt-0.5 h-5 w-5 flex-shrink-0 text-primary" />
                  <div>
                    <p className="font-medium text-primary">Defense Boost</p>
                    <p className="text-xs text-muted-foreground">Use tokens to enhance defense</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 rounded-lg bg-secondary/10 p-3">
                  <Zap className="mt-0.5 h-5 w-5 flex-shrink-0 text-secondary" />
                  <div>
                    <p className="font-medium text-secondary">Special Abilities</p>
                    <p className="text-xs text-muted-foreground">Unlock special card abilities</p>
                  </div>
                </div>
              </div>
            </div>

            {/* How it Works */}
            <div className="glass-card rounded-2xl p-6">
              <h2 className="mb-4 text-lg font-bold">How Claiming Works</h2>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/20 text-sm font-bold text-primary">1</div>
                  <p className="text-sm">Click the &quot;Claim Tokens&quot; button</p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/20 text-sm font-bold text-primary">2</div>
                  <p className="text-sm">MetaMask will popup asking for confirmation</p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/20 text-sm font-bold text-primary">3</div>
                  <p className="text-sm">Confirm the transaction in MetaMask</p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-neon-green/20 text-sm font-bold text-neon-green">4</div>
                  <p className="text-sm">Tokens are added to your wallet!</p>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            {isConnected && (
              <div className="rounded-xl border border-border bg-card/50 p-4">
                <p className="mb-3 text-sm font-medium">Quick Actions</p>
                <div className="flex gap-2">
                  <Button asChild variant="outline" size="sm" className="flex-1 gap-2">
                    <Link href="/mint">
                      <Coins className="h-4 w-4" />
                      Mint Cards
                    </Link>
                  </Button>
                  <Button asChild variant="outline" size="sm" className="flex-1 gap-2">
                    <Link href="/play">
                      <Sword className="h-4 w-4" />
                      Battle
                    </Link>
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Not Connected CTA */}
        {!isConnected && (
          <div className="mt-8 rounded-2xl border border-accent/30 bg-accent/10 p-6 text-center">
            <Wallet className="mx-auto mb-4 h-12 w-12 text-accent" />
            <h3 className="mb-2 text-lg font-bold">Connect Your Wallet</h3>
            <p className="mb-4 text-sm text-muted-foreground">
              Connect your MetaMask wallet to claim tokens and start playing
            </p>
            <Button onClick={connectWallet} className="gap-2">
              <Wallet className="h-4 w-4" />
              Connect Wallet
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        )}

        {/* Balance Summary */}
        {isConnected && (
          <div className="mt-8 rounded-2xl border border-primary/30 bg-gradient-to-r from-primary/10 to-secondary/10 p-6">
            <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
              <div>
                <p className="text-sm text-muted-foreground">Current Balance</p>
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl font-bold text-primary neon-text-cyan">
                    {parseFloat(tokenBalance).toFixed(0)}
                  </span>
                  <span className="text-xl text-primary/70">BTK</span>
                </div>
              </div>
              <div className="flex gap-3">
                <Button asChild className="gap-2 bg-gradient-to-r from-secondary to-accent">
                  <Link href="/mint">
                    <Coins className="h-4 w-4" />
                    Mint NFT Cards
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
