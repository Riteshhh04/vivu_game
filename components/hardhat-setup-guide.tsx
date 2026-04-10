"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { ChevronDown, ChevronUp, Terminal, Copy, Check, ExternalLink, Wallet, Network, FileCode } from "lucide-react"

export function HardhatSetupGuide() {
  const [isExpanded, setIsExpanded] = useState(false)
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null)

  const copyToClipboard = (text: string, index: number) => {
    navigator.clipboard.writeText(text)
    setCopiedIndex(index)
    setTimeout(() => setCopiedIndex(null), 2000)
  }

  const steps = [
    {
      title: "1. Install Dependencies",
      code: "pnpm install",
      description: "Install all project dependencies including Hardhat",
      icon: FileCode,
    },
    {
      title: "2. Compile Smart Contracts",
      code: "pnpm hardhat:compile",
      description: "Compile the BattleGame and BattleToken smart contracts",
      icon: FileCode,
    },
    {
      title: "3. Start Hardhat Node (Terminal 1)",
      code: "pnpm hardhat:node",
      description: "Start local blockchain - KEEP THIS RUNNING in a separate terminal",
      icon: Terminal,
    },
    {
      title: "4. Deploy Contracts (Terminal 2)",
      code: "pnpm hardhat:deploy",
      description: "Deploy contracts and auto-generate .env.local with addresses",
      icon: FileCode,
    },
    {
      title: "5. Setup Test Accounts (Optional)",
      code: "pnpm hardhat:setup",
      description: "Fund test accounts with tokens and mint sample cards",
      icon: Wallet,
    },
    {
      title: "6. Start Next.js App (Terminal 2)",
      code: "pnpm dev",
      description: "Start the frontend application",
      icon: Terminal,
    },
    {
      title: "7. Add Hardhat Network to MetaMask",
      code: `Network Name: Hardhat Local
RPC URL: http://127.0.0.1:8545
Chain ID: 31337
Currency Symbol: ETH`,
      description: "In MetaMask: Settings > Networks > Add Network",
      icon: Network,
    },
    {
      title: "8. Import Test Account to MetaMask",
      code: `Account #0 (10,000 ETH):
Address: 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266
Private Key: 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80`,
      description: "In MetaMask: Account Menu > Import Account > Paste Private Key",
      icon: Wallet,
    },
  ]

  return (
    <div className="glass-card rounded-2xl p-6">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex w-full items-center justify-between text-left"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-secondary/20">
            <Terminal className="h-5 w-5 text-secondary" />
          </div>
          <div>
            <h3 className="font-bold text-foreground">Local Setup Guide</h3>
            <p className="text-sm text-muted-foreground">Click to {isExpanded ? "hide" : "show"} Hardhat setup instructions</p>
          </div>
        </div>
        {isExpanded ? (
          <ChevronUp className="h-5 w-5 text-muted-foreground" />
        ) : (
          <ChevronDown className="h-5 w-5 text-muted-foreground" />
        )}
      </button>

      {isExpanded && (
        <div className="mt-6 space-y-4">
          <div className="flex items-center gap-2 rounded-lg bg-primary/10 p-3">
            <ExternalLink className="h-4 w-4 text-primary" />
            <a
              href="https://hardhat.org/docs"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-primary hover:underline"
            >
              Official Hardhat Documentation
            </a>
          </div>

          <div className="rounded-lg border border-neon-green/50 bg-neon-green/10 p-4">
            <p className="text-sm text-neon-green">
              <strong>Quick Start:</strong> You need 2 terminals - one for Hardhat node, one for Next.js app.
              The deploy script auto-generates the .env.local file with contract addresses.
            </p>
          </div>

          {steps.map((step, index) => {
            const Icon = step.icon
            return (
              <div key={index} className="rounded-xl border border-border bg-background/50 p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Icon className="h-4 w-4 text-primary" />
                  <h4 className="font-medium text-foreground">{step.title}</h4>
                </div>
                <p className="mb-3 text-sm text-muted-foreground">{step.description}</p>
                <div className="relative">
                  <pre className="overflow-x-auto rounded-lg bg-card p-3 font-mono text-xs text-muted-foreground">
                    {step.code}
                  </pre>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => copyToClipboard(step.code, index)}
                    className="absolute right-2 top-2 h-7 w-7 p-0"
                  >
                    {copiedIndex === index ? (
                      <Check className="h-4 w-4 text-neon-green" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </div>
            )
          })}

          <div className="rounded-lg border border-accent/50 bg-accent/10 p-4">
            <p className="text-sm text-accent">
              <strong>Note:</strong> The app runs in Demo Mode until contracts are deployed and addresses configured. 
              In Demo Mode, all transactions are simulated with realistic MetaMask-like behavior.
            </p>
          </div>

          <div className="rounded-lg border border-secondary/50 bg-secondary/10 p-4">
            <h4 className="font-medium text-secondary mb-2">Available Test Accounts</h4>
            <div className="space-y-2 text-xs font-mono text-muted-foreground">
              <p>Account #0: 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266</p>
              <p>Account #1: 0x70997970C51812dc3A010C7d01b50e0d17dc79C8</p>
              <p>Account #2: 0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC</p>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">Each has 10,000 ETH for testing.</p>
          </div>
        </div>
      )}
    </div>
  )
}
