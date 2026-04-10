"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useWeb3 } from "@/context/web3-context"
import { useSocket } from "@/context/socket-context"
import { LobbyRoom } from "@/components/lobby-room"
import { NFTCard } from "@/components/nft-card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Plus, Users, Swords, AlertTriangle, Check, RefreshCw, Wifi, WifiOff } from "lucide-react"

export default function LobbyPage() {
  const router = useRouter()
  const { account, isConnected, userCards, isMockMode } = useWeb3()
  const { rooms, currentRoom, isConnected: socketConnected, createRoom, joinRoom, leaveRoom, setReady, startGame } =
    useSocket()

  const [roomName, setRoomName] = useState("")
  const [isCreating, setIsCreating] = useState(false)
  const [selectedCard, setSelectedCard] = useState<number | null>(null)
  const [createDialogOpen, setCreateDialogOpen] = useState(false)

  const handleCreateRoom = async () => {
    if (!roomName.trim() || !account) return
    setIsCreating(true)
    createRoom(roomName, account)
    setRoomName("")
    setCreateDialogOpen(false)
    setIsCreating(false)
  }

  const handleJoinRoom = (roomId: string) => {
    if (!account) return
    joinRoom(roomId, account)
  }

  const handleSetReady = () => {
    if (selectedCard === null) return
    setReady(selectedCard)
  }

  const handleStartGame = () => {
    startGame()
    router.push("/battle")
  }

  const allPlayersReady = currentRoom?.players.every((p) => p.ready) && currentRoom.players.length === 2
  const isHost = currentRoom?.hostAddress.toLowerCase() === account?.toLowerCase()

  return (
    <div className="min-h-screen py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 flex flex-col items-center justify-between gap-4 sm:flex-row">
          <div>
            <h1 className="text-4xl font-bold neon-text-cyan">Battle Lobby</h1>
            <p className="mt-1 text-muted-foreground">Join a room or create your own battle arena</p>
          </div>
          <div className="flex items-center gap-3">
            {/* Socket Status */}
            <div
              className={`flex items-center gap-2 rounded-lg px-3 py-1.5 ${socketConnected ? "bg-neon-green/20" : "bg-destructive/20"}`}
            >
              {socketConnected ? (
                <>
                  <Wifi className="h-4 w-4 text-neon-green" />
                  <span className="text-xs font-medium text-neon-green">Connected</span>
                </>
              ) : (
                <>
                  <WifiOff className="h-4 w-4 text-destructive" />
                  <span className="text-xs font-medium text-destructive">Offline</span>
                </>
              )}
            </div>

            {/* Create Room Button */}
            <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
              <DialogTrigger asChild>
                <Button className="gap-2 bg-gradient-to-r from-primary to-secondary text-primary-foreground neon-glow-cyan">
                  <Plus className="h-4 w-4" />
                  Create Room
                </Button>
              </DialogTrigger>
              <DialogContent className="glass-card border-primary/30">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <Swords className="h-5 w-5 text-primary" />
                    Create Battle Room
                  </DialogTitle>
                  <DialogDescription>Set up a new battle arena for other players to join</DialogDescription>
                </DialogHeader>
                <div className="space-y-4 pt-4">
                  <div className="space-y-2">
                    <Label htmlFor="roomName">Room Name</Label>
                    <Input
                      id="roomName"
                      value={roomName}
                      onChange={(e) => setRoomName(e.target.value)}
                      placeholder="Enter room name..."
                      className="bg-background/50"
                    />
                  </div>
                  {!isConnected && (
                    <div className="flex items-center gap-2 rounded-lg bg-accent/20 p-3 text-sm text-accent">
                      <AlertTriangle className="h-4 w-4" />
                      Connect wallet to create a room
                    </div>
                  )}
                  <Button
                    onClick={handleCreateRoom}
                    disabled={!roomName.trim() || !isConnected || isCreating}
                    className="w-full gap-2 bg-gradient-to-r from-primary to-secondary"
                  >
                    <Plus className="h-4 w-4" />
                    {isCreating ? "Creating..." : "Create Room"}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Warning if not connected */}
        {!isConnected && (
          <div className="mb-8 flex items-center gap-3 rounded-xl border border-accent/50 bg-accent/10 p-4">
            <AlertTriangle className="h-6 w-6 text-accent" />
            <div>
              <p className="font-medium text-accent">Wallet not connected</p>
              <p className="text-sm text-muted-foreground">Connect your wallet to join or create battle rooms</p>
            </div>
          </div>
        )}

        {/* Current Room */}
        {currentRoom && (
          <div className="mb-8 rounded-2xl border-2 border-primary/50 glass-card p-6 neon-glow-cyan">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-foreground">Your Room: {currentRoom.name}</h2>
              <Button variant="outline" size="sm" onClick={leaveRoom} className="text-destructive border-destructive/50">
                Leave Room
              </Button>
            </div>

            {/* Players */}
            <div className="mb-6 grid gap-4 sm:grid-cols-2">
              {currentRoom.players.map((player) => (
                <div
                  key={player.id}
                  className="flex items-center justify-between rounded-xl bg-background/50 p-4 border border-border"
                >
                  <div>
                    <p className="font-mono text-foreground">
                      {player.address.slice(0, 6)}...{player.address.slice(-4)}
                    </p>
                    {player.address.toLowerCase() === account?.toLowerCase() && (
                      <span className="text-xs text-primary">(You)</span>
                    )}
                  </div>
                  {player.ready ? (
                    <div className="flex items-center gap-1 text-neon-green">
                      <Check className="h-4 w-4" />
                      <span className="text-sm">Ready</span>
                    </div>
                  ) : (
                    <span className="text-sm text-muted-foreground">Not Ready</span>
                  )}
                </div>
              ))}
              {currentRoom.players.length < 2 && (
                <div className="flex items-center justify-center rounded-xl border-2 border-dashed border-border p-4">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    Waiting for opponent...
                  </div>
                </div>
              )}
            </div>

            {/* Card Selection */}
            {!currentRoom.players.find((p) => p.address.toLowerCase() === account?.toLowerCase())?.ready && (
              <div className="mb-6">
                <h3 className="mb-4 text-lg font-medium text-foreground">Select Your Battle Card</h3>
                {userCards.length === 0 ? (
                  <div className="rounded-xl border border-border bg-background/50 p-8 text-center">
                    <p className="text-muted-foreground">You need to mint a card first!</p>
                    <Button variant="outline" className="mt-4" onClick={() => router.push("/mint")}>
                      Go to Mint
                    </Button>
                  </div>
                ) : (
                  <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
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
            )}

            {/* Actions */}
            <div className="flex flex-wrap items-center gap-4">
              {!currentRoom.players.find((p) => p.address.toLowerCase() === account?.toLowerCase())?.ready && (
                <Button
                  onClick={handleSetReady}
                  disabled={selectedCard === null}
                  className="gap-2 bg-neon-green text-background hover:bg-neon-green/90"
                >
                  <Check className="h-4 w-4" />
                  Ready
                </Button>
              )}

              {isHost && allPlayersReady && (
                <Button
                  onClick={handleStartGame}
                  className="gap-2 bg-gradient-to-r from-destructive to-accent text-destructive-foreground neon-glow-pink"
                >
                  <Swords className="h-4 w-4" />
                  Start Battle!
                </Button>
              )}

              {!isHost && allPlayersReady && (
                <p className="text-sm text-muted-foreground">Waiting for host to start the game...</p>
              )}
            </div>
          </div>
        )}

        {/* Available Rooms */}
        <div>
          <div className="mb-4 flex items-center gap-2">
            <Users className="h-5 w-5 text-primary" />
            <h2 className="text-xl font-bold text-foreground">Available Rooms</h2>
            <span className="rounded-full bg-primary/20 px-2 py-0.5 text-sm text-primary">
              {rooms.filter((r) => r.status === "waiting").length}
            </span>
          </div>

          {rooms.length === 0 ? (
            <div className="rounded-xl border border-border bg-card/50 p-8 text-center">
              <Users className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
              <p className="text-muted-foreground">No rooms available. Create one to start battling!</p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {rooms.map((room) => (
                <LobbyRoom
                  key={room.id}
                  {...room}
                  onJoin={() => handleJoinRoom(room.id)}
                  currentUserAddress={account || undefined}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
