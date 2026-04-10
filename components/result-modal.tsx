"use client"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Trophy, Skull, Swords, Home, RotateCcw } from "lucide-react"
import Link from "next/link"

interface ResultModalProps {
  isOpen: boolean
  isWinner: boolean
  playerAddress?: string
  opponentAddress?: string
  onPlayAgain?: () => void
  onClose?: () => void
}

export function ResultModal({ isOpen, isWinner, playerAddress, opponentAddress, onPlayAgain, onClose }: ResultModalProps) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
      <div
        className={cn(
          "relative w-full max-w-md rounded-2xl border-2 p-8 text-center",
          isWinner ? "border-neon-green/50 glass-card neon-glow-cyan" : "border-destructive/50 glass-card"
        )}
      >
        {/* Icon */}
        <div
          className={cn(
            "mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full",
            isWinner ? "bg-neon-green/20" : "bg-destructive/20"
          )}
        >
          {isWinner ? (
            <Trophy className="h-12 w-12 text-neon-green" />
          ) : (
            <Skull className="h-12 w-12 text-destructive" />
          )}
        </div>

        {/* Title */}
        <h2
          className={cn(
            "mb-2 text-4xl font-bold",
            isWinner ? "text-neon-green neon-text-cyan" : "text-destructive"
          )}
        >
          {isWinner ? "VICTORY!" : "DEFEAT"}
        </h2>

        {/* Subtitle */}
        <p className="mb-6 text-lg text-muted-foreground">
          {isWinner ? "You have conquered your opponent!" : "Your opponent has defeated you."}
        </p>

        {/* Battle Summary */}
        <div className="mb-8 rounded-xl border border-border bg-background/50 p-4">
          <div className="flex items-center justify-between text-sm">
            <div className="text-left">
              <p className="text-muted-foreground">You</p>
              <p className="font-mono text-foreground">
                {playerAddress ? `${playerAddress.slice(0, 6)}...${playerAddress.slice(-4)}` : "Player 1"}
              </p>
            </div>
            <Swords className="h-6 w-6 text-muted-foreground" />
            <div className="text-right">
              <p className="text-muted-foreground">Opponent</p>
              <p className="font-mono text-foreground">
                {opponentAddress ? `${opponentAddress.slice(0, 6)}...${opponentAddress.slice(-4)}` : "Player 2"}
              </p>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-3 sm:flex-row">
          {onPlayAgain && (
            <Button
              onClick={onPlayAgain}
              className="flex-1 gap-2 bg-gradient-to-r from-primary to-secondary text-primary-foreground neon-glow-cyan"
            >
              <RotateCcw className="h-4 w-4" />
              Play Again
            </Button>
          )}
          <Link href="/lobby" className="flex-1">
            <Button variant="outline" className="w-full gap-2" onClick={onClose}>
              <Home className="h-4 w-4" />
              Back to Lobby
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
