"use client"

import { cn } from "@/lib/utils"
import { Heart } from "lucide-react"

interface HealthBarProps {
  current: number
  max: number
  label?: string
  showNumbers?: boolean
  isLow?: boolean
  className?: string
}

export function HealthBar({ current, max, label, showNumbers = true, className }: HealthBarProps) {
  const percentage = Math.max(0, Math.min(100, (current / max) * 100))
  const isLow = percentage <= 25
  const isMedium = percentage <= 50 && percentage > 25

  return (
    <div className={cn("w-full", className)}>
      {/* Label and Numbers */}
      {(label || showNumbers) && (
        <div className="mb-1 flex items-center justify-between">
          {label && (
            <div className="flex items-center gap-1.5">
              <Heart
                className={cn(
                  "h-4 w-4",
                  isLow && "text-destructive health-pulse",
                  isMedium && "text-accent",
                  !isLow && !isMedium && "text-neon-green"
                )}
              />
              <span className="text-sm font-medium text-muted-foreground">{label}</span>
            </div>
          )}
          {showNumbers && (
            <span
              className={cn(
                "text-sm font-bold",
                isLow && "text-destructive",
                isMedium && "text-accent",
                !isLow && !isMedium && "text-neon-green"
              )}
            >
              {current} / {max}
            </span>
          )}
        </div>
      )}

      {/* Health Bar Container */}
      <div className="relative h-4 w-full overflow-hidden rounded-full bg-background/50 border border-border">
        {/* Background Glow */}
        <div
          className={cn(
            "absolute inset-0 opacity-20",
            isLow && "bg-destructive",
            isMedium && "bg-accent",
            !isLow && !isMedium && "bg-neon-green"
          )}
        />

        {/* Health Fill */}
        <div
          className={cn(
            "absolute inset-y-0 left-0 rounded-full transition-all duration-500 ease-out",
            isLow && "bg-gradient-to-r from-destructive to-destructive/80 health-pulse",
            isMedium && "bg-gradient-to-r from-accent to-accent/80",
            !isLow && !isMedium && "bg-gradient-to-r from-neon-green to-neon-green/80"
          )}
          style={{ width: `${percentage}%` }}
        >
          {/* Shine Effect */}
          <div className="absolute inset-0 bg-gradient-to-b from-white/30 to-transparent" />
        </div>

        {/* Tick Marks */}
        <div className="absolute inset-0 flex justify-between px-0.5">
          {[...Array(10)].map((_, i) => (
            <div key={i} className="h-full w-px bg-border/50" />
          ))}
        </div>
      </div>

      {/* Critical Warning */}
      {isLow && current > 0 && (
        <div className="mt-1 text-xs font-medium text-destructive animate-pulse">Critical Health!</div>
      )}
    </div>
  )
}

export function HealthBarLarge({ current, max, label, playerAddress }: HealthBarProps & { playerAddress?: string }) {
  const percentage = Math.max(0, Math.min(100, (current / max) * 100))
  const isLow = percentage <= 25
  const isMedium = percentage <= 50 && percentage > 25

  return (
    <div className="w-full space-y-2">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          {label && <h3 className="text-lg font-bold text-foreground">{label}</h3>}
          {playerAddress && (
            <p className="text-xs font-mono text-muted-foreground">
              {playerAddress.slice(0, 6)}...{playerAddress.slice(-4)}
            </p>
          )}
        </div>
        <div
          className={cn(
            "flex items-center gap-2 rounded-lg px-3 py-1.5",
            isLow && "bg-destructive/20",
            isMedium && "bg-accent/20",
            !isLow && !isMedium && "bg-neon-green/20"
          )}
        >
          <Heart
            className={cn(
              "h-5 w-5",
              isLow && "text-destructive health-pulse",
              isMedium && "text-accent",
              !isLow && !isMedium && "text-neon-green"
            )}
          />
          <span
            className={cn(
              "text-lg font-bold",
              isLow && "text-destructive",
              isMedium && "text-accent",
              !isLow && !isMedium && "text-neon-green"
            )}
          >
            {current}
          </span>
        </div>
      </div>

      {/* Large Health Bar */}
      <div className="relative h-6 w-full overflow-hidden rounded-full bg-background/50 border-2 border-border">
        <div
          className={cn(
            "absolute inset-y-0 left-0 rounded-full transition-all duration-700 ease-out",
            isLow && "bg-gradient-to-r from-destructive via-destructive/80 to-destructive/60 health-pulse",
            isMedium && "bg-gradient-to-r from-accent via-accent/80 to-accent/60",
            !isLow && !isMedium && "bg-gradient-to-r from-neon-green via-neon-green/80 to-neon-green/60"
          )}
          style={{ width: `${percentage}%` }}
        >
          <div className="absolute inset-0 bg-gradient-to-b from-white/40 to-transparent" />
        </div>

        {/* Percentage Text */}
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-sm font-bold text-foreground drop-shadow-lg">{Math.round(percentage)}%</span>
        </div>
      </div>
    </div>
  )
}
