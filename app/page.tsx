"use client"

import Link from "next/link"
import { useWeb3 } from "@/context/web3-context"
import { Button } from "@/components/ui/button"
import { NFTCard } from "@/components/nft-card"
import { HardhatSetupGuide } from "@/components/hardhat-setup-guide"
import { Swords, ImagePlus, Users, Wallet, Zap, Shield, Coins, ArrowRight, Sparkles } from "lucide-react"

export default function HomePage() {
  const { isConnected, connectWallet, isConnecting, userCards } = useWeb3()

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 lg:py-32">
        {/* Background Effects */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -left-1/4 top-0 h-[600px] w-[600px] rounded-full bg-primary/10 blur-3xl" />
          <div className="absolute -right-1/4 bottom-0 h-[600px] w-[600px] rounded-full bg-secondary/10 blur-3xl" />
          <div className="absolute left-1/2 top-1/2 h-[400px] w-[400px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/5 blur-3xl" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            {/* Badge */}
            <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-primary/20 px-4 py-1.5 text-sm font-medium text-primary">
              <Sparkles className="h-4 w-4" />
              Web3 Powered Gaming
            </div>

            {/* Title */}
            <h1 className="mb-6 text-5xl font-black leading-tight tracking-tight text-foreground sm:text-6xl lg:text-7xl">
              <span className="block">NFT Card</span>
              <span className="block bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent neon-text-cyan">
                Battle Arena
              </span>
            </h1>

            {/* Subtitle */}
            <p className="mx-auto mb-10 max-w-2xl text-lg text-muted-foreground sm:text-xl">
              Mint unique NFT cards, battle opponents in real-time, and prove your dominance on the blockchain. Every
              attack is verified, every victory is eternal.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
              {isConnected ? (
                <>
                  <Link href="/mint">
                    <Button
                      size="lg"
                      className="gap-2 bg-gradient-to-r from-primary to-secondary px-8 text-lg font-bold neon-glow-cyan"
                    >
                      <ImagePlus className="h-5 w-5" />
                      Mint Cards
                    </Button>
                  </Link>
                  <Link href="/battle">
                    <Button
                      size="lg"
                      variant="outline"
                      className="gap-2 border-accent text-accent hover:bg-accent/10 px-8 text-lg"
                    >
                      <Swords className="h-5 w-5" />
                      Start Battle
                    </Button>
                  </Link>
                </>
              ) : (
                <Button
                  size="lg"
                  onClick={connectWallet}
                  disabled={isConnecting}
                  className="gap-2 bg-gradient-to-r from-primary to-secondary px-8 text-lg font-bold neon-glow-cyan"
                >
                  <Wallet className="h-5 w-5" />
                  {isConnecting ? "Connecting..." : "Connect Wallet to Play"}
                </Button>
              )}
            </div>
          </div>

          {/* Preview Cards */}
          <div className="mt-20 flex items-center justify-center gap-4 sm:gap-8">
            <div className="-rotate-12 opacity-70 scale-75 sm:scale-90">
              <NFTCard id={1} attack={65} defense={45} health={100} rarity="Rare" showHealth={false} />
            </div>
            <div className="z-10 float-animation">
              <NFTCard id={2} attack={95} defense={80} health={100} rarity="Legendary" showHealth={false} />
            </div>
            <div className="rotate-12 opacity-70 scale-75 sm:scale-90">
              <NFTCard id={3} attack={75} defense={70} health={100} rarity="Epic" showHealth={false} />
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 border-t border-border/50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-16 text-center">
            <h2 className="mb-4 text-3xl font-bold text-foreground sm:text-4xl">How It Works</h2>
            <p className="text-lg text-muted-foreground">Blockchain-verified gameplay in three simple steps</p>
          </div>

          <div className="grid gap-8 md:grid-cols-3">
            {/* Step 1 */}
            <div className="group rounded-2xl border border-border bg-card/50 p-8 transition-all hover:border-primary/50 hover:neon-glow-cyan">
              <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-xl bg-primary/20 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                <ImagePlus className="h-7 w-7" />
              </div>
              <h3 className="mb-3 text-xl font-bold text-foreground">1. Mint NFT Cards</h3>
              <p className="text-muted-foreground">
                Create unique battle cards with custom attack and defense stats. Each card is an NFT on the blockchain.
              </p>
            </div>

            {/* Step 2 */}
            <div className="group rounded-2xl border border-border bg-card/50 p-8 transition-all hover:border-secondary/50 hover:neon-glow-purple">
              <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-xl bg-secondary/20 text-secondary transition-colors group-hover:bg-secondary group-hover:text-secondary-foreground">
                <Users className="h-7 w-7" />
              </div>
              <h3 className="mb-3 text-xl font-bold text-foreground">2. Find Opponents</h3>
              <p className="text-muted-foreground">
                Join the multiplayer lobby, create or join battle rooms, and match with opponents worldwide.
              </p>
            </div>

            {/* Step 3 */}
            <div className="group rounded-2xl border border-border bg-card/50 p-8 transition-all hover:border-accent/50 hover:neon-glow-pink">
              <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-xl bg-accent/20 text-accent transition-colors group-hover:bg-accent group-hover:text-accent-foreground">
                <Swords className="h-7 w-7" />
              </div>
              <h3 className="mb-3 text-xl font-bold text-foreground">3. Battle & Win</h3>
              <p className="text-muted-foreground">
                Attack opponents with blockchain-verified transactions. Every move is recorded on-chain forever.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 border-t border-border/50 bg-card/30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <div className="text-center">
              <div className="mb-2 flex items-center justify-center gap-2">
                <Zap className="h-6 w-6 text-primary" />
                <span className="text-4xl font-black text-foreground">100%</span>
              </div>
              <p className="text-muted-foreground">On-Chain Verified</p>
            </div>
            <div className="text-center">
              <div className="mb-2 flex items-center justify-center gap-2">
                <Shield className="h-6 w-6 text-secondary" />
                <span className="text-4xl font-black text-foreground">4</span>
              </div>
              <p className="text-muted-foreground">Card Rarities</p>
            </div>
            <div className="text-center">
              <div className="mb-2 flex items-center justify-center gap-2">
                <Coins className="h-6 w-6 text-accent" />
                <span className="text-4xl font-black text-foreground">5</span>
              </div>
              <p className="text-muted-foreground">Tokens Per Attack</p>
            </div>
            <div className="text-center">
              <div className="mb-2 flex items-center justify-center gap-2">
                <Swords className="h-6 w-6 text-destructive" />
                <span className="text-4xl font-black text-foreground">PvP</span>
              </div>
              <p className="text-muted-foreground">Real-Time Battles</p>
            </div>
          </div>
        </div>
      </section>

      {/* User Cards Section */}
      {isConnected && userCards.length > 0 && (
        <section className="py-20 border-t border-border/50">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-8 flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-foreground">Your Cards</h2>
                <p className="text-muted-foreground">Ready for battle</p>
              </div>
              <Link href="/mint">
                <Button variant="outline" className="gap-2">
                  View All
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {userCards.slice(0, 4).map((card) => (
                <NFTCard key={card.id} {...card} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA Section */}
      <section className="py-20 border-t border-border/50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-primary/20 via-secondary/20 to-accent/20 p-8 sm:p-12 lg:p-16">
            <div className="absolute inset-0 bg-card/50 backdrop-blur-sm" />
            <div className="relative text-center">
              <h2 className="mb-4 text-3xl font-bold text-foreground sm:text-4xl">Ready to Battle?</h2>
              <p className="mx-auto mb-8 max-w-xl text-lg text-muted-foreground">
                Connect your wallet, mint your first card, and join the arena. The blockchain awaits your legend.
              </p>
              {isConnected ? (
                <Link href="/lobby">
                  <Button
                    size="lg"
                    className="gap-2 bg-gradient-to-r from-primary to-secondary px-8 text-lg font-bold neon-glow-cyan"
                  >
                    <Users className="h-5 w-5" />
                    Enter Lobby
                  </Button>
                </Link>
              ) : (
                <Button
                  size="lg"
                  onClick={connectWallet}
                  disabled={isConnecting}
                  className="gap-2 bg-gradient-to-r from-primary to-secondary px-8 text-lg font-bold neon-glow-cyan"
                >
                  <Wallet className="h-5 w-5" />
                  Connect Wallet
                </Button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Setup Guide Section */}
      <section className="py-12 border-t border-border/50">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <HardhatSetupGuide />
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/50 py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-secondary">
                <Swords className="h-4 w-4 text-primary-foreground" />
              </div>
              <span className="font-bold text-foreground">NFT Battle Arena</span>
            </div>
            <p className="text-sm text-muted-foreground">Built for Hardhat Local Network</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
