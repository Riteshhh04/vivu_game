// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title BattleToken
 * @notice ERC20 token used for in-game actions like attacks
 * @dev Simple ERC20 token with minting capability for game mechanics
 */
contract BattleToken is ERC20, Ownable {
    uint256 public constant INITIAL_SUPPLY = 1000 * 10**18; // 1000 tokens
    uint256 public constant FAUCET_AMOUNT = 100 * 10**18; // 100 tokens per claim
    uint256 public constant FAUCET_COOLDOWN = 1 hours;

    mapping(address => uint256) public lastFaucetClaim;

    event TokensClaimed(address indexed user, uint256 amount);
    event TokensMinted(address indexed to, uint256 amount);

    constructor() ERC20("Battle Token", "BTK") Ownable(msg.sender) {
        // Mint initial supply to deployer
        _mint(msg.sender, INITIAL_SUPPLY);
    }

    /**
     * @notice Claim free tokens from the faucet (for testing)
     * @dev Users can claim tokens once per hour
     */
    function claimFaucet() external {
        require(
            block.timestamp >= lastFaucetClaim[msg.sender] + FAUCET_COOLDOWN,
            "Faucet: Must wait before claiming again"
        );

        lastFaucetClaim[msg.sender] = block.timestamp;
        _mint(msg.sender, FAUCET_AMOUNT);

        emit TokensClaimed(msg.sender, FAUCET_AMOUNT);
    }

    /**
     * @notice Check if user can claim from faucet
     * @param user The address to check
     * @return canClaim Whether the user can claim
     * @return timeUntilClaim Seconds until next claim is available
     */
    function canClaimFaucet(address user) external view returns (bool canClaim, uint256 timeUntilClaim) {
        uint256 nextClaimTime = lastFaucetClaim[user] + FAUCET_COOLDOWN;
        if (block.timestamp >= nextClaimTime) {
            return (true, 0);
        } else {
            return (false, nextClaimTime - block.timestamp);
        }
    }

    /**
     * @notice Mint tokens to an address (only owner)
     * @param to The address to mint to
     * @param amount The amount to mint
     */
    function mint(address to, uint256 amount) external onlyOwner {
        _mint(to, amount);
        emit TokensMinted(to, amount);
    }

    /**
     * @notice Burn tokens from the caller's balance
     * @param amount The amount to burn
     */
    function burn(uint256 amount) external {
        _burn(msg.sender, amount);
    }
}
