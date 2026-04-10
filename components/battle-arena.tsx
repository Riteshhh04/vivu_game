"use client"

import { useState, useEffect } from "react"
import { useWeb3 } from "@/context/web3-context"
import { useSocket } from "@/context/socket-context"
import { NFTCard } from "@/components/nft-card"
import { HealthBarLarge } from "@/components/health-bar"
import { TransactionStatus, type TransactionState } from "@/components/transaction-status"
import { ResultModal } from "@/components/result-modal"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { Swords, Shield, Coins, AlertTriangle, Zap } from "lucide-react"
import { ATTACK_COST, isValidAddress, HARDHAT_CHAIN_ID } from "@/lib/contracts"

interface BattleCard {
  id: number
  attack: number
  defense: number
  health: number
  rarity: "Common" | "Rare" | "Epic" | "Legendary"
}

interface BattleArenaProps {
  gameId: number
  playerCard: BattleCard
  opponentCard: BattleCard
  playerAddress: string
  opponentAddress: string
  initialPlayerHealth?: number
  initialOpponentHealth?: number
}

export function BattleArena({
  gameId,
  playerCard,
  opponentCard,
  playerAddress,
  opponentAddress,
  initialPlayerHealth = 100,
  initialOpponentHealth = 100,
}: BattleArenaProps) {
  const { battleContract, tokenBalance, refreshTokenBalance, isMockMode, chainId } = useWeb3()
  const { gameState, updateGameState, sendAttack } = useSocket()

  const [playerHealth, setPlayerHealth] = useState(initialPlayerHealth)
  const [opponentHealth, setOpponentHealth] = useState(initialOpponentHealth)
  const [isPlayerTurn, setIsPlayerTurn] = useState(true)
  const [txState, setTxState] = useState<TransactionState>("idle")
  const [txHash, setTxHash] = useState<string>()
  const [isAttacking, setIsAttacking] = useState(false)
  const [showDamage, setShowDamage] = useState<{ player: boolean; amount: number } | null>(null)
  const [gameEnded, setGameEnded] = useState(false)
  const [isWinner, setIsWinner] = useState(false)
  const [opponentAnimating, setOpponentAnimating] = useState(false)
  const [playerAnimating, setPlayerAnimating] = useState(false)

  // Sync with socket game state
  useEffect(() => {
    if (gameState) {
      setPlayerHealth(gameState.player1Health)
      setOpponentHealth(gameState.player2Health)
      setIsPlayerTurn(gameState.currentTurn.toLowerCase() === playerAddress.toLowerCase())

      if (gameState.winner) {
        setGameEnded(true)
        setIsWinner(gameState.winner.toLowerCase() === playerAddress.toLowerCase())
      }
    }
  }, [gameState, playerAddress])

  const hasEnoughTokens = parseFloat(tokenBalance) >= ATTACK_COST

  const calculateDamage = (attackerAttack: number, defenderDefense: number) => {
    return Math.max(1, attackerAttack - Math.floor(defenderDefense / 2))
  }

  const handleAttack = async () => {
    if (!isPlayerTurn || isAttacking) return

    if (!hasEnoughTokens) {
      alert(`You need ${ATTACK_COST} tokens to attack!`)
      return
    }

    setIsAttacking(true)
    setTxState("waiting")

    try {
      // Check if we can use real blockchain or need mock mode
      const canUseBlockchain = battleContract && !isMockMode && isValidAddress(opponentAddress)
      
      if (canUseBlockchain) {
        // Real blockchain attack - use validated address
        const tx = await battleContract.attack(gameId, opponentAddress)
        setTxHash(tx.hash)
        setTxState("pending")

        // Wait for confirmation
        const receipt = await tx.wait()
        setTxState("success")

        // Send attack notification via socket
        sendAttack(tx.hash)

        // Fetch updated game state from blockchain
        const state = await battleContract.getGameState(gameId)
        const newPlayerHealth = Number(state.player1Health)
        const newOpponentHealth = Number(state.player2Health)
        const damage = opponentHealth - newOpponentHealth

        // Animate
        setPlayerAnimating(true)
        setTimeout(() => setPlayerAnimating(false), 500)

        setShowDamage({ player: false, amount: damage })
        setTimeout(() => setShowDamage(null), 1000)

        setOpponentHealth(newOpponentHealth)
        setPlayerHealth(newPlayerHealth)
        setIsPlayerTurn(state.currentTurn.toLowerCase() === playerAddress.toLowerCase())

        // Update socket game state
        updateGameState({
          player1: playerAddress,
          player2: opponentAddress,
          player1Health: newPlayerHealth,
          player2Health: newOpponentHealth,
          currentTurn: state.currentTurn,
          winner: state.winner === "0x0000000000000000000000000000000000000000" ? null : state.winner,
          isActive: state.isActive,
        })

        // Check for winner
        if (state.winner !== "0x0000000000000000000000000000000000000000") {
          setGameEnded(true)
          setIsWinner(state.winner.toLowerCase() === playerAddress.toLowerCase())
        }

        await refreshTokenBalance()
      } else {
        // Mock mode - simulate attack
        await new Promise((r) => setTimeout(r, 1000))
        setTxState("pending")
        setTxHash("0x" + Math.random().toString(16).slice(2))
        await new Promise((r) => setTimeout(r, 2000))
        setTxState("success")

        const damage = calculateDamage(playerCard.attack, opponentCard.defense)

        // Animate attack
        setPlayerAnimating(true)
        setTimeout(() => setPlayerAnimating(false), 500)

        setShowDamage({ player: false, amount: damage })
        setTimeout(() => setShowDamage(null), 1000)

        const newOpponentHealth = Math.max(0, opponentHealth - damage)
        setOpponentHealth(newOpponentHealth)

        if (newOpponentHealth <= 0) {
          setGameEnded(true)
          setIsWinner(true)
        } else {
          setIsPlayerTurn(false)
          // Simulate opponent turn
          setTimeout(() => simulateOpponentAttack(), 2000)
        }
      }
    } catch (error) {
      console.error("Attack error:", error)
      setTxState("failed")
    } finally {
      setIsAttacking(false)
      setTimeout(() => setTxState("idle"), 3000)
    }
  }

  const simulateOpponentAttack = () => {
    const damage = calculateDamage(opponentCard.attack, playerCard.defense)

    setOpponentAnimating(true)
    setTimeout(() => setOpponentAnimating(false), 500)

    setShowDamage({ player: true, amount: damage })
    setTimeout(() => setShowDamage(null), 1000)

    const newPlayerHealth = Math.max(0, playerHealth - damage)
    setPlayerHealth(newPlayerHealth)

    if (newPlayerHealth <= 0) {
      setGameEnded(true)
      setIsWinner(false)
    } else {
      setIsPlayerTurn(true)
    }
  }

  const handlePlayAgain = () => {
    setGameEnded(false)
    setPlayerHealth(100)
    setOpponentHealth(100)
    setIsPlayerTurn(true)
    setTxState("idle")
    setTxHash(undefined)
  }

  return (
    <div className="relative min-h-[80vh]">
      {/* Battle Arena Background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-background via-card to-background" />
        <div className="absolute left-1/2 top-1/2 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/5 blur-3xl" />
      </div>

      <div className="relative z-10 mx-auto max-w-6xl px-4 py-8">
        {/* Turn Indicator */}
        <div className="mb-8 text-center">
          <div
            className={cn(
              "inline-flex items-center gap-2 rounded-full px-6 py-2 text-lg font-bold",
              isPlayerTurn ? "bg-neon-green/20 text-neon-green neon-glow-cyan" : "bg-accent/20 text-accent"
            )}
          >
            <Zap className={cn("h-5 w-5", isPlayerTurn && "animate-pulse")} />
            {isPlayerTurn ? "Your Turn" : "Opponent's Turn"}
          </div>
        </div>

        {/* Battle Field */}
        <div className="grid gap-8 lg:grid-cols-[1fr_auto_1fr]">
          {/* Player Side */}
          <div className="space-y-4">
            <HealthBarLarge
              current={playerHealth}
              max={100}
              label="You"
              playerAddress={playerAddress}
            />
            <div
              className={cn(
                "flex justify-center",
                playerAnimating && "attack-animation",
                showDamage?.player && "damage-flash"
              )}
            >
              <NFTCard
                {...playerCard}
                health={playerHealth}
                className={cn("w-64", isPlayerTurn && "ring-2 ring-neon-green ring-offset-2 ring-offset-background")}
              />
            </div>
            {showDamage?.player && (
              <div className="text-center text-2xl font-bold text-destructive animate-bounce">-{showDamage.amount}</div>
            )}
          </div>

          {/* VS / Attack Section */}
          <div className="flex flex-col items-center justify-center gap-6">
            <div className="text-4xl font-black text-muted-foreground">VS</div>

            {/* Token Balance */}
            <div className="flex items-center gap-2 rounded-lg bg-secondary/20 px-4 py-2">
              <Coins className="h-5 w-5 text-secondary" />
              <span className="font-bold text-secondary">{parseFloat(tokenBalance).toFixed(2)} BTK</span>
            </div>

            {/* Attack Cost Warning */}
            {!hasEnoughTokens && (
              <div className="flex items-center gap-2 rounded-lg bg-destructive/20 px-3 py-2 text-sm text-destructive">
                <AlertTriangle className="h-4 w-4" />
                Need {ATTACK_COST} tokens
              </div>
            )}

            {/* Attack Button */}
            <Button
              onClick={handleAttack}
              disabled={!isPlayerTurn || isAttacking || !hasEnoughTokens || gameEnded}
              className={cn(
                "h-20 w-20 rounded-full text-lg font-bold transition-all",
                isPlayerTurn && hasEnoughTokens && !gameEnded
                  ? "bg-gradient-to-r from-destructive to-accent neon-glow-pink hover:scale-110"
                  : "bg-muted"
              )}
            >
              <Swords className="h-8 w-8" />
            </Button>
            <p className="text-sm text-muted-foreground">
              {isAttacking ? "Attacking..." : `Cost: ${ATTACK_COST} tokens`}
            </p>

            {/* Transaction Status */}
            {txState !== "idle" && (
              <TransactionStatus state={txState} txHash={txHash} chainId={chainId || HARDHAT_CHAIN_ID} className="w-64" />
            )}
          </div>

          {/* Opponent Side */}
          <div className="space-y-4">
            <HealthBarLarge
              current={opponentHealth}
              max={100}
              label="Opponent"
              playerAddress={opponentAddress}
            />
            <div
              className={cn(
                "flex justify-center",
                opponentAnimating && "attack-animation",
                showDamage && !showDamage.player && "damage-flash"
              )}
            >
              <NFTCard
                {...opponentCard}
                health={opponentHealth}
                className={cn("w-64", !isPlayerTurn && "ring-2 ring-accent ring-offset-2 ring-offset-background")}
              />
            </div>
            {showDamage && !showDamage.player && (
              <div className="text-center text-2xl font-bold text-destructive animate-bounce">-{showDamage.amount}</div>
            )}
          </div>
        </div>

        {/* Game Rules */}
        <div className="mt-12 rounded-xl border border-border bg-card/50 p-4">
          <h3 className="mb-3 flex items-center gap-2 text-lg font-bold text-foreground">
            <Shield className="h-5 w-5 text-primary" />
            Battle Rules
          </h3>
          <div className="grid gap-4 text-sm text-muted-foreground sm:grid-cols-3">
            <div>
              <p className="font-medium text-foreground">Damage Formula</p>
              <p>Damage = Attack - (Defense / 2)</p>
            </div>
            <div>
              <p className="font-medium text-foreground">Attack Cost</p>
              <p>{ATTACK_COST} tokens per attack</p>
            </div>
            <div>
              <p className="font-medium text-foreground">Victory Condition</p>
              <p>Reduce opponent health to 0</p>
            </div>
          </div>
        </div>
      </div>

      {/* Result Modal */}
      <ResultModal
        isOpen={gameEnded}
        isWinner={isWinner}
        playerAddress={playerAddress}
        opponentAddress={opponentAddress}
        onPlayAgain={isMockMode ? handlePlayAgain : undefined}
      />
    </div>
  )
}
