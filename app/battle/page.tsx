"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useWeb3 } from "@/context/web3-context"
import { useSocket } from "@/context/socket-context"
import { BattleArena } from "@/components/battle-arena"
import { NFTCard } from "@/components/nft-card"
import { Button } from "@/components/ui/button"
import { AlertTriangle, Swords, ArrowLeft, Sparkles } from "lucide-react"
import Link from "next/link"

export default function BattlePage() {
  const router = useRouter()
  const { account, isConnected, userCards, isMockMode } = useWeb3()
  const { currentRoom, gameState } = useSocket()

  const [selectedCard, setSelectedCard] = useState<number | null>(null)
  const [gameStarted, setGameStarted] = useState(false)
  const [mockOpponentCard, setMockOpponentCard] = useState({
    id: 999,
    attack: 70,
    defense: 60,
    health: 100,
    rarity: "Epic" as const,
  })

  // Check if we have a real game from the lobby
  useEffect(() => {
    if (gameState && currentRoom) {
      setGameStarted(true)
    }
  }, [gameState, currentRoom])

  const handleStartDemo = () => {
    if (selectedCard === null) return
    // Generate random opponent card for demo
    setMockOpponentCard({
      id: 999,
      attack: Math.floor(Math.random() * 50) + 50,
      defense: Math.floor(Math.random() * 50) + 40,
      health: 100,
      rarity: ["Rare", "Epic", "Legendary"][Math.floor(Math.random() * 3)] as "Rare" | "Epic" | "Legendary",
    })
    setGameStarted(true)
  }

  // Not connected warning
  if (!isConnected) {
    return (
      <div className="min-h-screen py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-center py-20">
            <div className="mb-8 flex h-24 w-24 items-center justify-center rounded-full bg-accent/20">
              <AlertTriangle className="h-12 w-12 text-accent" />
            </div>
            <h1 className="mb-4 text-3xl font-bold text-foreground">Wallet Not Connected</h1>
            <p className="mb-8 text-center text-muted-foreground">
              Connect your wallet to access the battle arena and fight other players.
            </p>
            <div className="flex gap-4">
              <Link href="/">
                <Button variant="outline" className="gap-2">
                  <ArrowLeft className="h-4 w-4" />
                  Back Home
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Game started - show battle arena
  if (gameStarted && selectedCard !== null) {
    const playerCard = userCards.find((c) => c.id === selectedCard) || {
      id: selectedCard,
      attack: 75,
      defense: 50,
      health: 100,
      rarity: "Rare" as const,
    }

    const opponentCard = currentRoom
      ? {
          id: 1000,
          attack: 65,
          defense: 55,
          health: 100,
          rarity: "Epic" as const,
        }
      : mockOpponentCard

    return (
      <div className="min-h-screen">
        {/* Header */}
        <div className="glass-card border-b border-border/50 px-4 py-3">
          <div className="mx-auto flex max-w-7xl items-center justify-between">
            <Link href="/lobby">
              <Button variant="ghost" size="sm" className="gap-2">
                <ArrowLeft className="h-4 w-4" />
                Leave Battle
              </Button>
            </Link>
            <div className="flex items-center gap-2">
              <Swords className="h-5 w-5 text-primary" />
              <span className="font-bold text-foreground">
                {currentRoom ? currentRoom.name : "Demo Battle"}
              </span>
            </div>
            {isMockMode && (
              <div className="rounded-full bg-accent/20 px-3 py-1 text-xs font-medium text-accent">Demo Mode</div>
            )}
          </div>
        </div>

        {/* Battle Arena */}
        <BattleArena
          gameId={currentRoom?.gameId || 0}
          playerCard={playerCard}
          opponentCard={opponentCard}
          playerAddress={account || "0x0000000000000000000000000000000000000001"}
          opponentAddress={currentRoom?.players.find((p) => p.address !== account)?.address || "0x0000000000000000000000000000000000000002"}
        />
      </div>
    )
  }

  // Card selection before battle
  return (
    <div className="min-h-screen py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold neon-text-cyan">Battle Arena</h1>
          <p className="mt-2 text-muted-foreground">Select your card and prepare for battle</p>
        </div>

        {/* Demo Mode Notice */}
        {isMockMode && (
          <div className="mb-8 flex items-center gap-3 rounded-xl border border-accent/50 bg-accent/10 p-4">
            <AlertTriangle className="h-6 w-6 text-accent" />
            <div>
              <p className="font-medium text-accent">Demo Mode Active</p>
              <p className="text-sm text-muted-foreground">
                Connect wallet with real contract for blockchain-verified battles
              </p>
            </div>
          </div>
        )}

        {/* No Room Warning */}
        {!currentRoom && (
          <div className="mb-8 rounded-xl border border-primary/30 bg-primary/10 p-4">
            <p className="font-medium text-primary">No active battle room</p>
            <p className="text-sm text-muted-foreground">
              You can start a demo battle below, or go to the{" "}
              <Link href="/lobby" className="text-primary underline">
                lobby
              </Link>{" "}
              to find a real opponent.
            </p>
          </div>
        )}

        {/* Card Selection */}
        <div className="mb-8">
          <h2 className="mb-4 text-xl font-bold text-foreground">Select Your Battle Card</h2>

          {userCards.length === 0 ? (
            <div className="rounded-xl border border-border bg-card/50 p-8 text-center">
              <Sparkles className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
              <p className="mb-4 text-muted-foreground">You need to mint a card first!</p>
              <Link href="/mint">
                <Button className="gap-2 bg-gradient-to-r from-primary to-secondary">
                  <Sparkles className="h-4 w-4" />
                  Mint a Card
                </Button>
              </Link>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {userCards.map((card) => (
                <NFTCard
                  key={card.id}
                  {...card}
                  isSelected={selectedCard === card.id}
                  onClick={() => setSelectedCard(card.id)}
                />
              ))}
            </div>
          )}
        </div>

        {/* Start Battle Button */}
        {userCards.length > 0 && (
          <div className="flex justify-center">
            <Button
              onClick={handleStartDemo}
              disabled={selectedCard === null}
              className="gap-2 bg-gradient-to-r from-destructive to-accent px-8 py-6 text-lg font-bold neon-glow-pink"
            >
              <Swords className="h-6 w-6" />
              Start Demo Battle
            </Button>
          </div>
        )}

        {/* Instructions */}
        <div className="mt-12 rounded-xl border border-border bg-card/50 p-6">
          <h3 className="mb-4 text-lg font-bold text-foreground">How to Battle</h3>
          <div className="grid gap-4 text-sm text-muted-foreground sm:grid-cols-2 lg:grid-cols-4">
            <div className="flex items-start gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/20 text-primary font-bold">
                1
              </div>
              <div>
                <p className="font-medium text-foreground">Select a Card</p>
                <p>Choose your NFT card with the best stats</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/20 text-primary font-bold">
                2
              </div>
              <div>
                <p className="font-medium text-foreground">Find Opponent</p>
                <p>Join a lobby room or start a demo battle</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/20 text-primary font-bold">
                3
              </div>
              <div>
                <p className="font-medium text-foreground">Attack!</p>
                <p>Click attack and confirm the transaction</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/20 text-primary font-bold">
                4
              </div>
              <div>
                <p className="font-medium text-foreground">Win!</p>
                <p>Reduce opponent health to 0 to win</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
