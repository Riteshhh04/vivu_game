"use client"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Users, Crown, Swords, Check, Clock } from "lucide-react"

interface Player {
  id: string
  address: string
  cardId?: number
  ready: boolean
}

interface LobbyRoomProps {
  id: string
  name: string
  hostAddress: string
  players: Player[]
  status: "waiting" | "ready" | "playing" | "finished"
  onJoin?: () => void
  isJoining?: boolean
  currentUserAddress?: string
}

const statusConfig = {
  waiting: {
    label: "Waiting",
    color: "text-accent",
    bg: "bg-accent/20",
    icon: Clock,
  },
  ready: {
    label: "Ready",
    color: "text-neon-green",
    bg: "bg-neon-green/20",
    icon: Check,
  },
  playing: {
    label: "In Battle",
    color: "text-destructive",
    bg: "bg-destructive/20",
    icon: Swords,
  },
  finished: {
    label: "Finished",
    color: "text-muted-foreground",
    bg: "bg-muted/20",
    icon: Check,
  },
}

export function LobbyRoom({
  id,
  name,
  hostAddress,
  players,
  status,
  onJoin,
  isJoining,
  currentUserAddress,
}: LobbyRoomProps) {
  const config = statusConfig[status]
  const StatusIcon = config.icon
  const isInRoom = players.some((p) => p.address.toLowerCase() === currentUserAddress?.toLowerCase())
  const isFull = players.length >= 2
  const canJoin = !isInRoom && !isFull && status === "waiting"

  return (
    <div
      className={cn(
        "rounded-xl border border-border bg-card/50 p-4 transition-all hover:border-primary/50",
        status === "playing" && "border-destructive/30"
      )}
    >
      {/* Header */}
      <div className="mb-4 flex items-start justify-between">
        <div>
          <h3 className="text-lg font-bold text-foreground">{name}</h3>
          <p className="text-xs font-mono text-muted-foreground">Room #{id.slice(0, 8)}</p>
        </div>
        <div className={cn("flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium", config.bg, config.color)}>
          <StatusIcon className="h-3 w-3" />
          {config.label}
        </div>
      </div>

      {/* Players */}
      <div className="mb-4 space-y-2">
        {players.map((player, index) => (
          <div key={player.id} className="flex items-center justify-between rounded-lg bg-background/50 px-3 py-2">
            <div className="flex items-center gap-2">
              {player.address.toLowerCase() === hostAddress.toLowerCase() && (
                <Crown className="h-4 w-4 text-accent" />
              )}
              <span className="font-mono text-sm text-foreground">
                {player.address.slice(0, 6)}...{player.address.slice(-4)}
              </span>
              {player.address.toLowerCase() === currentUserAddress?.toLowerCase() && (
                <span className="text-xs text-primary">(You)</span>
              )}
            </div>
            {player.ready && <Check className="h-4 w-4 text-neon-green" />}
          </div>
        ))}

        {/* Empty slot */}
        {players.length < 2 && (
          <div className="flex items-center justify-center rounded-lg border-2 border-dashed border-border px-3 py-3">
            <span className="text-sm text-muted-foreground">Waiting for opponent...</span>
          </div>
        )}
      </div>

      {/* Player count */}
      <div className="mb-4 flex items-center justify-between text-sm text-muted-foreground">
        <div className="flex items-center gap-1">
          <Users className="h-4 w-4" />
          <span>
            {players.length}/2 Players
          </span>
        </div>
      </div>

      {/* Join Button */}
      {canJoin && onJoin && (
        <Button
          onClick={onJoin}
          disabled={isJoining}
          className="w-full gap-2 bg-gradient-to-r from-primary to-secondary text-primary-foreground"
        >
          <Swords className="h-4 w-4" />
          {isJoining ? "Joining..." : "Join Battle"}
        </Button>
      )}

      {isInRoom && (
        <div className="text-center text-sm text-primary">You are in this room</div>
      )}

      {isFull && !isInRoom && status === "waiting" && (
        <div className="text-center text-sm text-muted-foreground">Room is full</div>
      )}

      {status === "playing" && !isInRoom && (
        <div className="text-center text-sm text-destructive">Battle in progress</div>
      )}
    </div>
  )
}
