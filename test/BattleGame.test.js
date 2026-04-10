const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("BattleGame", function () {
  let battleGame;
  let battleToken;
  let owner;
  let player1;
  let player2;

  beforeEach(async function () {
    [owner, player1, player2] = await ethers.getSigners();

    // Deploy BattleToken
    const BattleToken = await ethers.getContractFactory("BattleToken");
    battleToken = await BattleToken.deploy();
    await battleToken.waitForDeployment();

    // Deploy BattleGame
    const BattleGame = await ethers.getContractFactory("BattleGame");
    battleGame = await BattleGame.deploy();
    await battleGame.waitForDeployment();
  });

  describe("Card Minting", function () {
    it("Should mint a card with valid stats", async function () {
      const tx = await battleGame.connect(player1).mintCard(50, 50);
      await tx.wait();

      const cards = await battleGame.getPlayerCards(player1.address);
      expect(cards.length).to.equal(1);

      const card = await battleGame.cards(cards[0]);
      expect(card.attack).to.equal(50n);
      expect(card.defense).to.equal(50n);
      expect(card.health).to.equal(100n);
      expect(card.owner).to.equal(player1.address);
    });

    it("Should reject invalid attack stats", async function () {
      await expect(
        battleGame.connect(player1).mintCard(5, 50)
      ).to.be.revertedWith("Attack must be between 10-100");

      await expect(
        battleGame.connect(player1).mintCard(150, 50)
      ).to.be.revertedWith("Attack must be between 10-100");
    });

    it("Should reject invalid defense stats", async function () {
      await expect(
        battleGame.connect(player1).mintCard(50, 5)
      ).to.be.revertedWith("Defense must be between 10-100");

      await expect(
        battleGame.connect(player1).mintCard(50, 150)
      ).to.be.revertedWith("Defense must be between 10-100");
    });

    it("Should emit CardMinted event", async function () {
      await expect(battleGame.connect(player1).mintCard(75, 60))
        .to.emit(battleGame, "CardMinted")
        .withArgs(1n, player1.address, 75n, 60n);
    });

    it("Should increment card counter", async function () {
      await battleGame.connect(player1).mintCard(50, 50);
      await battleGame.connect(player1).mintCard(60, 40);

      expect(await battleGame.cardCounter()).to.equal(2n);
    });
  });

  describe("Game Management", function () {
    beforeEach(async function () {
      // Mint cards for both players
      await battleGame.connect(player1).mintCard(75, 50);
      await battleGame.connect(player2).mintCard(60, 70);
    });

    it("Should create a new game when joining", async function () {
      const tx = await battleGame.connect(player1).joinGame(1);
      await tx.wait();

      const game = await battleGame.games(1);
      expect(game.player1).to.equal(player1.address);
      expect(game.player2).to.equal(ethers.ZeroAddress);
      expect(game.isActive).to.equal(true);
    });

    it("Should allow second player to join existing game", async function () {
      await battleGame.connect(player1).joinGame(1);
      await battleGame.connect(player2).joinGame(2);

      const game = await battleGame.games(1);
      expect(game.player1).to.equal(player1.address);
      expect(game.player2).to.equal(player2.address);
    });

    it("Should prevent joining if already in a game", async function () {
      await battleGame.connect(player1).joinGame(1);

      // Mint another card for player1
      await battleGame.connect(player1).mintCard(80, 40);

      await expect(
        battleGame.connect(player1).joinGame(3)
      ).to.be.revertedWith("Already in a game");
    });
  });

  describe("Battle Mechanics", function () {
    beforeEach(async function () {
      // Mint cards for both players
      await battleGame.connect(player1).mintCard(75, 50);
      await battleGame.connect(player2).mintCard(60, 70);

      // Both join game
      await battleGame.connect(player1).joinGame(1);
      await battleGame.connect(player2).joinGame(2);
    });

    it("Should execute attack and deal damage", async function () {
      // Player 1 attacks (damage = 75 - 70/2 = 75 - 35 = 40)
      await battleGame.connect(player1).attack(1, player2.address);

      const game = await battleGame.games(1);
      expect(game.player2Health).to.equal(60n); // 100 - 40
      expect(game.currentTurn).to.equal(player2.address);
    });

    it("Should prevent attacking when not your turn", async function () {
      await expect(
        battleGame.connect(player2).attack(1, player1.address)
      ).to.be.revertedWith("Not your turn");
    });

    it("Should end game when health reaches zero", async function () {
      // Simulate multiple attacks until game ends
      for (let i = 0; i < 10; i++) {
        const game = await battleGame.games(1);
        if (!game.isActive) break;

        if (game.currentTurn === player1.address) {
          await battleGame.connect(player1).attack(1, player2.address);
        } else {
          await battleGame.connect(player2).attack(1, player1.address);
        }
      }

      const finalGame = await battleGame.games(1);
      expect(finalGame.isActive).to.equal(false);
      expect(finalGame.winner).to.not.equal(ethers.ZeroAddress);
    });
  });

  describe("BattleToken", function () {
    it("Should have correct initial supply", async function () {
      const balance = await battleToken.balanceOf(owner.address);
      expect(balance).to.equal(ethers.parseEther("1000"));
    });

    it("Should allow faucet claims", async function () {
      await battleToken.connect(player1).claimFaucet();

      const balance = await battleToken.balanceOf(player1.address);
      expect(balance).to.equal(ethers.parseEther("100"));
    });

    it("Should enforce faucet cooldown", async function () {
      await battleToken.connect(player1).claimFaucet();

      await expect(
        battleToken.connect(player1).claimFaucet()
      ).to.be.revertedWith("Faucet: Must wait before claiming again");
    });
  });
});
