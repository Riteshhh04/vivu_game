"use client"

import Link from "next/link"
import { useWeb3 } from "@/context/web3-context"
import { Button } from "@/components/ui/button"
import { Wallet, Unplug, Coins, Swords, Home, ImagePlus, Users, AlertTriangle, RefreshCw } from "lucide-react"
import { formatAddress, isHardhatNetwork } from "@/lib/contracts"

export function Navbar() {
  const { 
    account, 
    isConnected, 
    isConnecting, 
    connectWallet, 
    disconnectWallet, 
    networkName, 
    tokenBalance, 
    isMockMode,
    chainId,
    isCorrectNetwork,
    switchToHardhat,
  } = useWeb3()
  
  const isHardhat = chainId !== null && isHardhatNetwork(chainId)

  return (
    <nav className="glass-card sticky top-0 z-50 border-b border-border/50">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <div className="relative flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-secondary neon-glow-cyan">
              <Swords className="h-6 w-6 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold neon-text-cyan">NFT Battle</span>
          </Link>

          {/* Navigation Links */}
          <div className="hidden items-center gap-1 md:flex">
            <Link href="/">
              <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground hover:text-foreground">
                <Home className="h-4 w-4" />
                Home
              </Button>
            </Link>
            <Link href="/tokens">
              <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground hover:text-foreground">
                <Coins className="h-4 w-4" />
                Get Tokens
              </Button>
            </Link>
            <Link href="/mint">
              <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground hover:text-foreground">
                <ImagePlus className="h-4 w-4" />
                Mint Cards
              </Button>
            </Link>
            <Link href="/lobby">
              <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground hover:text-foreground">
                <Users className="h-4 w-4" />
                Lobby
              </Button>
            </Link>
            <Link href="/battle">
              <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground hover:text-foreground">
                <Swords className="h-4 w-4" />
                Battle
              </Button>
            </Link>
          </div>

          {/* Wallet Section */}
          <div className="flex items-center gap-4">
            {isConnected && (
              <>
                {/* Token Balance */}
                <div className="hidden items-center gap-2 rounded-lg bg-secondary/20 px-3 py-1.5 sm:flex">
                  <Coins className="h-4 w-4 text-secondary" />
                  <span className="text-sm font-medium text-secondary">{parseFloat(tokenBalance).toFixed(2)} BTK</span>
                </div>

                {/* Network Badge */}
                <div className={`hidden items-center gap-2 rounded-lg px-3 py-1.5 lg:flex ${isCorrectNetwork ? "bg-primary/20" : "bg-destructive/20"}`}>
                  <div className={`h-2 w-2 rounded-full ${isCorrectNetwork ? "bg-neon-green animate-pulse" : "bg-destructive"}`} />
                  <span className={`text-xs font-medium ${isCorrectNetwork ? "text-primary" : "text-destructive"}`}>
                    {isHardhat && "Hardhat"} {!isHardhat && networkName}
                  </span>
                  {!isCorrectNetwork && (
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={switchToHardhat}
                      className="h-auto p-0.5 text-destructive hover:bg-destructive/20"
                    >
                      <RefreshCw className="h-3 w-3" />
                    </Button>
                  )}
                </div>
              </>
            )}

            {/* Mock Mode Warning */}
            {isMockMode && (
              <div className="hidden items-center gap-2 rounded-lg bg-accent/20 px-3 py-1.5 sm:flex">
                <span className="text-xs font-medium text-accent">Demo Mode</span>
              </div>
            )}

            {/* Connect/Disconnect Button */}
            {isConnected ? (
              <div className="flex items-center gap-2">
                <div className="rounded-lg bg-card px-3 py-1.5 border border-border">
                  <span className="text-sm font-mono text-foreground">{formatAddress(account!)}</span>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={disconnectWallet}
                  className="gap-2 border-destructive/50 text-destructive hover:bg-destructive/20"
                >
                  <Unplug className="h-4 w-4" />
                  <span className="hidden sm:inline">Disconnect</span>
                </Button>
              </div>
            ) : (
              <Button
                onClick={connectWallet}
                disabled={isConnecting}
                className="gap-2 bg-gradient-to-r from-primary to-secondary text-primary-foreground hover:opacity-90 neon-glow-cyan"
              >
                <Wallet className="h-4 w-4" />
                {isConnecting ? "Connecting..." : "Connect Wallet"}
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      <div className="border-t border-border/50 md:hidden">
        <div className="flex justify-around py-2">
          <Link href="/">
            <Button variant="ghost" size="sm" className="flex-col gap-1 h-auto py-2">
              <Home className="h-4 w-4" />
              <span className="text-xs">Home</span>
            </Button>
          </Link>
          <Link href="/tokens">
            <Button variant="ghost" size="sm" className="flex-col gap-1 h-auto py-2">
              <Coins className="h-4 w-4" />
              <span className="text-xs">Tokens</span>
            </Button>
          </Link>
          <Link href="/mint">
            <Button variant="ghost" size="sm" className="flex-col gap-1 h-auto py-2">
              <ImagePlus className="h-4 w-4" />
              <span className="text-xs">Mint</span>
            </Button>
          </Link>
          <Link href="/lobby">
            <Button variant="ghost" size="sm" className="flex-col gap-1 h-auto py-2">
              <Users className="h-4 w-4" />
              <span className="text-xs">Lobby</span>
            </Button>
          </Link>
          <Link href="/battle">
            <Button variant="ghost" size="sm" className="flex-col gap-1 h-auto py-2">
              <Swords className="h-4 w-4" />
              <span className="text-xs">Battle</span>
            </Button>
          </Link>
        </div>
      </div>
    </nav>
  )
}
