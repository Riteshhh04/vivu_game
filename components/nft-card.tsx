"use client"

import { cn } from "@/lib/utils"
import { Sword, Shield, Heart, Sparkles } from "lucide-react"

interface NFTCardProps {
  id: number
  attack: number
  defense: number
  health: number
  rarity: "Common" | "Rare" | "Epic" | "Legendary"
  isSelected?: boolean
  onClick?: () => void
  showHealth?: boolean
  isAnimating?: boolean
  className?: string
}

const rarityConfig = {
  Common: {
    border: "border-muted-foreground/30",
    glow: "",
    badge: "bg-muted text-muted-foreground",
    gradient: "from-muted/20 to-muted/10",
  },
  Rare: {
    border: "border-primary/50",
    glow: "neon-glow-cyan",
    badge: "bg-primary/20 text-primary",
    gradient: "from-primary/20 to-primary/5",
  },
  Epic: {
    border: "border-secondary/50",
    glow: "neon-glow-purple",
    badge: "bg-secondary/20 text-secondary",
    gradient: "from-secondary/20 to-secondary/5",
  },
  Legendary: {
    border: "border-accent/50",
    glow: "neon-glow-pink",
    badge: "bg-accent/20 text-accent",
    gradient: "from-accent/20 to-accent/5",
  },
}

export function NFTCard({
  id,
  attack,
  defense,
  health,
  rarity,
  isSelected = false,
  onClick,
  showHealth = true,
  isAnimating = false,
  className,
}: NFTCardProps) {
  const config = rarityConfig[rarity]

  return (
    <div
      onClick={onClick}
      className={cn(
        "relative cursor-pointer rounded-xl border-2 bg-gradient-to-br p-4 transition-all duration-300",
        config.border,
        config.gradient,
        isSelected && config.glow,
        isSelected && "scale-105 ring-2 ring-primary ring-offset-2 ring-offset-background",
        isAnimating && "attack-animation",
        onClick && "hover:scale-105",
        "glass-card",
        className
      )}
    >
      {/* Rarity Badge */}
      <div className={cn("absolute -top-2 right-3 rounded-full px-3 py-0.5 text-xs font-bold", config.badge)}>
        {rarity}
      </div>

      {/* Card ID */}
      <div className="absolute top-3 left-3 text-xs font-mono text-muted-foreground">#{id}</div>

      {/* Card Visual */}
      <div className="mb-4 mt-4 flex items-center justify-center">
        <div
          className={cn(
            "relative flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br",
            rarity === "Legendary" && "from-accent/40 to-secondary/40",
            rarity === "Epic" && "from-secondary/40 to-primary/40",
            rarity === "Rare" && "from-primary/40 to-muted/40",
            rarity === "Common" && "from-muted/40 to-background"
          )}
        >
          <Sparkles
            className={cn(
              "h-12 w-12",
              rarity === "Legendary" && "text-accent",
              rarity === "Epic" && "text-secondary",
              rarity === "Rare" && "text-primary",
              rarity === "Common" && "text-muted-foreground"
            )}
          />
          {rarity === "Legendary" && (
            <div className="absolute inset-0 rounded-full animate-pulse bg-accent/20" />
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="space-y-2">
        {/* Attack */}
        <div className="flex items-center justify-between rounded-lg bg-background/50 px-3 py-2">
          <div className="flex items-center gap-2">
            <Sword className="h-4 w-4 text-destructive" />
            <span className="text-sm font-medium text-muted-foreground">Attack</span>
          </div>
          <span className="font-bold text-destructive">{attack}</span>
        </div>

        {/* Defense */}
        <div className="flex items-center justify-between rounded-lg bg-background/50 px-3 py-2">
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium text-muted-foreground">Defense</span>
          </div>
          <span className="font-bold text-primary">{defense}</span>
        </div>

        {/* Health */}
        {showHealth && (
          <div className="flex items-center justify-between rounded-lg bg-background/50 px-3 py-2">
            <div className="flex items-center gap-2">
              <Heart className="h-4 w-4 text-neon-green" />
              <span className="text-sm font-medium text-muted-foreground">Health</span>
            </div>
            <span className="font-bold text-neon-green">{health}</span>
          </div>
        )}
      </div>
    </div>
  )
}

export function NFTCardSkeleton() {
  return (
    <div className="relative rounded-xl border-2 border-border bg-card p-4 animate-pulse">
      <div className="mb-4 mt-4 flex items-center justify-center">
        <div className="h-24 w-24 rounded-full bg-muted" />
      </div>
      <div className="space-y-2">
        <div className="h-10 rounded-lg bg-muted" />
        <div className="h-10 rounded-lg bg-muted" />
        <div className="h-10 rounded-lg bg-muted" />
      </div>
    </div>
  )
}
