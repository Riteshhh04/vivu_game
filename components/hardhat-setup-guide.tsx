"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { ChevronDown, ChevronUp, Terminal, Copy, Check, ExternalLink } from "lucide-react"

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
      title: "1. Install Hardhat",
      code: "npm install --save-dev hardhat",
      description: "Initialize a new Hardhat project in your contracts folder",
    },
    {
      title: "2. Create Contract",
      code: `// contracts/BattleCards.sol
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract BattleCards {
    struct Card {
        uint256 id;
        uint256 attack;
        uint256 defense;
        uint256 health;
        address owner;
    }
    
    uint256 public nextCardId = 1;
    mapping(uint256 => Card) public cards;
    mapping(address => uint256[]) public playerCards;
    
    event CardMinted(uint256 indexed cardId, address indexed owner, uint256 attack, uint256 defense);
    
    function mintCard(uint256 attack, uint256 defense) external returns (uint256) {
        require(attack >= 10 && attack <= 100, "Invalid attack");
        require(defense >= 10 && defense <= 100, "Invalid defense");
        
        uint256 cardId = nextCardId++;
        cards[cardId] = Card(cardId, attack, defense, 100, msg.sender);
        playerCards[msg.sender].push(cardId);
        
        emit CardMinted(cardId, msg.sender, attack, defense);
        return cardId;
    }
    
    function getPlayerCards(address player) external view returns (uint256[] memory) {
        return playerCards[player];
    }
}`,
      description: "Create your battle card smart contract",
    },
    {
      title: "3. Start Hardhat Node",
      code: "npx hardhat node",
      description: "Start local blockchain (keep this terminal running)",
    },
    {
      title: "4. Deploy Contract",
      code: "npx hardhat run scripts/deploy.js --network localhost",
      description: "Deploy contract and copy the address",
    },
    {
      title: "5. Configure Environment",
      code: `NEXT_PUBLIC_BATTLE_CONTRACT_ADDRESS=0x...your_contract_address
NEXT_PUBLIC_TOKEN_CONTRACT_ADDRESS=0x...your_token_address`,
      description: "Add these to your .env.local file",
    },
    {
      title: "6. Add Hardhat to MetaMask",
      code: `Network Name: Hardhat Local
RPC URL: http://127.0.0.1:8545
Chain ID: 31337
Currency Symbol: ETH`,
      description: "Add custom network in MetaMask settings",
    },
    {
      title: "7. Import Test Account",
      code: "Private Key: 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80",
      description: "Import Hardhat's default account (Account #0 with 10000 ETH)",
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
            <h3 className="font-bold text-foreground">Hardhat Setup Guide</h3>
            <p className="text-sm text-muted-foreground">Click to {isExpanded ? "hide" : "show"} local blockchain setup</p>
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

          {steps.map((step, index) => (
            <div key={index} className="rounded-xl border border-border bg-background/50 p-4">
              <h4 className="mb-2 font-medium text-foreground">{step.title}</h4>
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
          ))}

          <div className="rounded-lg border border-accent/50 bg-accent/10 p-4">
            <p className="text-sm text-accent">
              <strong>Note:</strong> The app runs in Demo Mode until you configure the contract addresses. 
              All transactions will be simulated with realistic MetaMask-like behavior.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
