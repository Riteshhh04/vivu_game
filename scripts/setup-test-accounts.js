const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

/**
 * This script sets up test accounts with tokens and mints sample cards
 * Run after deploying contracts to localhost
 */
async function main() {
  console.log("Setting up test accounts...\n");

  // Load deployment info
  const deploymentPath = path.join(__dirname, "..", "deployments", "localhost.json");
  if (!fs.existsSync(deploymentPath)) {
    console.error("Deployment file not found! Run 'npx hardhat run scripts/deploy.js --network localhost' first.");
    process.exit(1);
  }

  const deployment = JSON.parse(fs.readFileSync(deploymentPath, "utf8"));
  const tokenAddress = deployment.contracts.BattleToken.address;
  const gameAddress = deployment.contracts.BattleGame.address;

  // Get contracts
  const BattleToken = await hre.ethers.getContractFactory("BattleToken");
  const battleToken = BattleToken.attach(tokenAddress);

  const BattleGame = await hre.ethers.getContractFactory("BattleGame");
  const battleGame = BattleGame.attach(gameAddress);

  // Get signers (test accounts)
  const signers = await hre.ethers.getSigners();
  const [deployer, account1, account2] = signers;

  console.log("Deployer:", deployer.address);
  console.log("Test Account 1:", account1.address);
  console.log("Test Account 2:", account2.address);
  console.log("");

  // Transfer tokens to test accounts
  console.log("Transferring tokens to test accounts...");
  const tokenAmount = hre.ethers.parseEther("500"); // 500 tokens each

  await battleToken.connect(deployer).transfer(account1.address, tokenAmount);
  console.log(`  Sent 500 BTK to ${account1.address}`);

  await battleToken.connect(deployer).transfer(account2.address, tokenAmount);
  console.log(`  Sent 500 BTK to ${account2.address}`);

  // Mint sample cards for each account
  console.log("\nMinting sample cards for test accounts...");

  // Account 1 cards
  let tx = await battleGame.connect(account1).mintCard(75, 50);
  await tx.wait();
  console.log("  Account 1: Minted Rare card (ATK: 75, DEF: 50)");

  tx = await battleGame.connect(account1).mintCard(95, 85);
  await tx.wait();
  console.log("  Account 1: Minted Legendary card (ATK: 95, DEF: 85)");

  // Account 2 cards
  tx = await battleGame.connect(account2).mintCard(60, 70);
  await tx.wait();
  console.log("  Account 2: Minted Rare card (ATK: 60, DEF: 70)");

  tx = await battleGame.connect(account2).mintCard(85, 75);
  await tx.wait();
  console.log("  Account 2: Minted Epic card (ATK: 85, DEF: 75)");

  // Display balances
  console.log("\n" + "=".repeat(60));
  console.log("ACCOUNT SETUP COMPLETE");
  console.log("=".repeat(60));

  for (const account of [deployer, account1, account2]) {
    const ethBalance = await hre.ethers.provider.getBalance(account.address);
    const tokenBalance = await battleToken.balanceOf(account.address);
    const cards = await battleGame.getPlayerCards(account.address);

    console.log(`\n${account.address}`);
    console.log(`  ETH Balance: ${hre.ethers.formatEther(ethBalance)} ETH`);
    console.log(`  BTK Balance: ${hre.ethers.formatEther(tokenBalance)} BTK`);
    console.log(`  Cards Owned: ${cards.length}`);
  }

  console.log("\n" + "=".repeat(60));
  console.log("HARDHAT TEST ACCOUNTS (Import these to MetaMask)");
  console.log("=".repeat(60));
  console.log("\nAccount #0 (Deployer): 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266");
  console.log("Private Key: 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80");
  console.log("\nAccount #1: 0x70997970C51812dc3A010C7d01b50e0d17dc79C8");
  console.log("Private Key: 0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d");
  console.log("\nAccount #2: 0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC");
  console.log("Private Key: 0x5de4111afa1a4b94908f83103eb1f1706367c2e68ca870fc3fb9a804cdab365a");
  console.log("=".repeat(60));
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("Setup failed:", error);
    process.exit(1);
  });
