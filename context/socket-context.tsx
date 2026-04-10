"use client"

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react"
import { io, Socket } from "socket.io-client"

interface Room {
  id: string
  name: string
  host: string
  hostAddress: string
  players: Player[]
  status: "waiting" | "ready" | "playing" | "finished"
  gameId?: number
}

interface Player {
  id: string
  address: string
  cardId?: number
  ready: boolean
}

interface GameState {
  player1: string
  player2: string
  player1Health: number
  player2Health: number
  currentTurn: string
  winner: string | null
  isActive: boolean
}

interface SocketContextType {
  socket: Socket | null
  isConnected: boolean
  rooms: Room[]
  currentRoom: Room | null
  gameState: GameState | null
  createRoom: (name: string, hostAddress: string) => void
  joinRoom: (roomId: string, playerAddress: string) => void
  leaveRoom: () => void
  setReady: (cardId: number) => void
  startGame: () => void
  sendAttack: (txHash: string) => void
  updateGameState: (state: GameState) => void
}

const SocketContext = createContext<SocketContextType | undefined>(undefined)

// Socket server URL - Replace with your actual socket server
const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:3001"

export function SocketProvider({ children }: { children: ReactNode }) {
  const [socket, setSocket] = useState<Socket | null>(null)
  const [isConnected, setIsConnected] = useState(false)
  const [rooms, setRooms] = useState<Room[]>([])
  const [currentRoom, setCurrentRoom] = useState<Room | null>(null)
  const [gameState, setGameState] = useState<GameState | null>(null)

  useEffect(() => {
    // Initialize socket connection
    const newSocket = io(SOCKET_URL, {
      transports: ["websocket", "polling"],
      autoConnect: true,
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    })

    newSocket.on("connect", () => {
      console.log("[v0] Socket connected:", newSocket.id)
      setIsConnected(true)
    })

    newSocket.on("disconnect", () => {
      console.log("[v0] Socket disconnected")
      setIsConnected(false)
    })

    newSocket.on("connect_error", (error) => {
      console.log("[v0] Socket connection error:", error.message)
      // Use mock data when socket server is not available
      setRooms([
        {
          id: "mock-room-1",
          name: "Battle Arena #1",
          host: "mock-host",
          hostAddress: "0x1234...5678",
          players: [{ id: "mock-host", address: "0x1234...5678", ready: true }],
          status: "waiting",
        },
        {
          id: "mock-room-2",
          name: "Legendary Fight",
          host: "mock-host-2",
          hostAddress: "0xabcd...efgh",
          players: [{ id: "mock-host-2", address: "0xabcd...efgh", ready: true }],
          status: "waiting",
        },
      ])
    })

    newSocket.on("rooms:update", (updatedRooms: Room[]) => {
      setRooms(updatedRooms)
    })

    newSocket.on("room:joined", (room: Room) => {
      setCurrentRoom(room)
    })

    newSocket.on("room:updated", (room: Room) => {
      setCurrentRoom(room)
    })

    newSocket.on("room:left", () => {
      setCurrentRoom(null)
    })

    newSocket.on("game:started", (state: GameState) => {
      setGameState(state)
    })

    newSocket.on("game:updated", (state: GameState) => {
      setGameState(state)
    })

    newSocket.on("game:ended", (state: GameState) => {
      setGameState(state)
    })

    newSocket.on("opponent:attacked", (data: { txHash: string; damage: number }) => {
      console.log("[v0] Opponent attacked:", data)
    })

    setSocket(newSocket)

    return () => {
      newSocket.close()
    }
  }, [])

  const createRoom = useCallback(
    (name: string, hostAddress: string) => {
      if (socket) {
        socket.emit("room:create", { name, hostAddress })
      } else {
        // Mock room creation
        const mockRoom: Room = {
          id: `room-${Date.now()}`,
          name,
          host: "local-player",
          hostAddress,
          players: [{ id: "local-player", address: hostAddress, ready: false }],
          status: "waiting",
        }
        setCurrentRoom(mockRoom)
        setRooms((prev) => [...prev, mockRoom])
      }
    },
    [socket]
  )

  const joinRoom = useCallback(
    (roomId: string, playerAddress: string) => {
      if (socket) {
        socket.emit("room:join", { roomId, playerAddress })
      } else {
        // Mock room join
        const room = rooms.find((r) => r.id === roomId)
        if (room) {
          const updatedRoom = {
            ...room,
            players: [...room.players, { id: "local-player", address: playerAddress, ready: false }],
            status: room.players.length >= 1 ? ("ready" as const) : ("waiting" as const),
          }
          setCurrentRoom(updatedRoom)
        }
      }
    },
    [socket, rooms]
  )

  const leaveRoom = useCallback(() => {
    if (socket && currentRoom) {
      socket.emit("room:leave", { roomId: currentRoom.id })
    }
    setCurrentRoom(null)
    setGameState(null)
  }, [socket, currentRoom])

  const setReady = useCallback(
    (cardId: number) => {
      if (socket && currentRoom) {
        socket.emit("player:ready", { roomId: currentRoom.id, cardId })
      } else if (currentRoom) {
        // Mock ready state
        const updatedRoom = {
          ...currentRoom,
          players: currentRoom.players.map((p) =>
            p.id === "local-player" ? { ...p, cardId, ready: true } : p
          ),
        }
        setCurrentRoom(updatedRoom)
      }
    },
    [socket, currentRoom]
  )

  const startGame = useCallback(() => {
    if (socket && currentRoom) {
      socket.emit("game:start", { roomId: currentRoom.id })
    } else if (currentRoom) {
      // Mock game start
      const mockGameState: GameState = {
        player1: currentRoom.players[0]?.address || "",
        player2: currentRoom.players[1]?.address || "0xOpponent...Address",
        player1Health: 100,
        player2Health: 100,
        currentTurn: currentRoom.players[0]?.address || "",
        winner: null,
        isActive: true,
      }
      setGameState(mockGameState)
    }
  }, [socket, currentRoom])

  const sendAttack = useCallback(
    (txHash: string) => {
      if (socket && currentRoom) {
        socket.emit("game:attack", { roomId: currentRoom.id, txHash })
      }
    },
    [socket, currentRoom]
  )

  const updateGameState = useCallback(
    (state: GameState) => {
      setGameState(state)
      if (socket && currentRoom) {
        socket.emit("game:sync", { roomId: currentRoom.id, state })
      }
    },
    [socket, currentRoom]
  )

  return (
    <SocketContext.Provider
      value={{
        socket,
        isConnected,
        rooms,
        currentRoom,
        gameState,
        createRoom,
        joinRoom,
        leaveRoom,
        setReady,
        startGame,
        sendAttack,
        updateGameState,
      }}
    >
      {children}
    </SocketContext.Provider>
  )
}

export function useSocket() {
  const context = useContext(SocketContext)
  if (context === undefined) {
    throw new Error("useSocket must be used within a SocketProvider")
  }
  return context
}
