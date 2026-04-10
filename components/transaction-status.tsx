"use client"

import { cn } from "@/lib/utils"
import { Loader2, CheckCircle, XCircle, Clock, ExternalLink } from "lucide-react"
import { getExplorerUrl, isHardhatNetwork, HARDHAT_CHAIN_ID } from "@/lib/contracts"

export type TransactionState = "idle" | "waiting" | "pending" | "success" | "failed"

interface TransactionStatusProps {
  state: TransactionState
  txHash?: string
  chainId?: number
  message?: string
  className?: string
}

const stateConfig = {
  idle: {
    icon: null,
    label: "",
    color: "text-muted-foreground",
    bg: "bg-muted/20",
  },
  waiting: {
    icon: Clock,
    label: "Waiting for MetaMask...",
    color: "text-accent",
    bg: "bg-accent/20",
  },
  pending: {
    icon: Loader2,
    label: "Transaction Pending...",
    color: "text-primary",
    bg: "bg-primary/20",
  },
  success: {
    icon: CheckCircle,
    label: "Transaction Confirmed!",
    color: "text-neon-green",
    bg: "bg-neon-green/20",
  },
  failed: {
    icon: XCircle,
    label: "Transaction Failed",
    color: "text-destructive",
    bg: "bg-destructive/20",
  },
}

export function TransactionStatus({ state, txHash, chainId = HARDHAT_CHAIN_ID, message, className }: TransactionStatusProps) {
  if (state === "idle") return null

  const config = stateConfig[state]
  const Icon = config.icon
  const explorerUrl = getExplorerUrl(chainId, txHash || "")
  const isHardhat = isHardhatNetwork(chainId)

  return (
    <div className={cn("rounded-xl border border-border p-4", config.bg, className)}>
      <div className="flex items-center gap-3">
        {Icon && (
          <Icon
            className={cn("h-6 w-6", config.color, state === "pending" && "animate-spin", state === "waiting" && "animate-pulse")}
          />
        )}
        <div className="flex-1">
          <p className={cn("font-medium", config.color)}>{message || config.label}</p>
          {txHash && (
            <div className="mt-1">
              <span className="font-mono text-sm text-muted-foreground">
                {txHash.slice(0, 10)}...{txHash.slice(-8)}
              </span>
              {!isHardhat && explorerUrl && (
                <a
                  href={explorerUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ml-2 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary transition-colors"
                >
                  View
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
              {isHardhat && (
                <span className="ml-2 text-xs text-muted-foreground">(Hardhat Local)</span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export function TransactionStatusInline({ state, message }: { state: TransactionState; message?: string }) {
  if (state === "idle") return null

  const config = stateConfig[state]
  const Icon = config.icon

  return (
    <div className={cn("flex items-center gap-2 text-sm", config.color)}>
      {Icon && <Icon className={cn("h-4 w-4", state === "pending" && "animate-spin", state === "waiting" && "animate-pulse")} />}
      <span>{message || config.label}</span>
    </div>
  )
}
