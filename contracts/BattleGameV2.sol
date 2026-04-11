// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/**
 * @title BattleGameV2
 * @notice Production-ready NFT Card Battle Game with improved security
 * @dev Combines ERC721 NFT functionality with battle mechanics
 * @dev Uses commit-reveal scheme for random stats when minting
 */
contract BattleGameV2 is ERC721, Ownable, ReentrancyGuard {
    
    // ============ Structs ============
    
    struct Card {
        uint256 id;
        uint256 attack;
        uint256 defense;
        uint256 level;
        uint256 experience;
        uint256 wins;
        uint256 losses;
        Rarity rarity;
    }

    struct Game {
        uint256 id;
        address player1;
        address player2;
        uint256 player1CardId;
        uint256 player2CardId;
        uint256 player1Health;
        uint256 player2Health;
        address currentTurn;
        address winner;
        GameStatus status;
        uint256 createdAt;
        uint256 lastActionAt;
        uint256 turnTimeLimit;
    }

    struct PlayerStats {
        uint256 totalGames;
        uint256 wins;
        uint256 losses;
        uint256 totalDamageDealt;
        uint256 cardsOwned;
        uint256 rank;
    }

    struct MintCommit {
        bytes32 commitHash;
        uint256 commitBlock;
        bool revealed;
    }

    // ============ Enums ============
    
    enum Rarity { Common, Rare, Epic, Legendary }
    enum GameStatus { Waiting, Active, Completed, Cancelled, TimedOut }

    // ============ Constants ============
    
    uint256 public constant INITIAL_HEALTH = 100;
    uint256 public constant MIN_STAT = 10;
    uint256 public constant MAX_STAT = 100;
    uint256 public constant COMMIT_REVEAL_DELAY = 1; // blocks
    uint256 public constant DEFAULT_TURN_TIME = 300; // 5 minutes
    uint256 public constant XP_PER_WIN = 100;
    uint256 public constant XP_PER_LOSS = 25;
    uint256 public constant XP_FOR_LEVEL_UP = 500;
    uint256 public constant MAX_LEVEL = 50;

    // ============ State Variables ============
    
    uint256 public cardCounter;
    uint256 public gameCounter;
    uint256 public mintFee = 0.001 ether;
    
    mapping(uint256 => Card) public cards;
    mapping(uint256 => Game) public games;
    mapping(address => uint256[]) public playerCards;
    mapping(address => uint256) public playerActiveGame;
    mapping(address => PlayerStats) public playerStats;
    mapping(address => MintCommit) public mintCommits;
    
    // Leaderboard - top 100 players by wins
    address[] public leaderboard;
    mapping(address => uint256) public leaderboardPosition;

    // ============ Events ============
    
    event CardMinted(uint256 indexed cardId, address indexed owner, uint256 attack, uint256 defense, Rarity rarity);
    event CardLevelUp(uint256 indexed cardId, uint256 newLevel);
    event GameCreated(uint256 indexed gameId, address indexed player1, uint256 cardId);
    event PlayerJoined(uint256 indexed gameId, address indexed player2, uint256 cardId);
    event AttackExecuted(uint256 indexed gameId, address indexed attacker, address indexed defender, uint256 damage, bool isCritical);
    event GameEnded(uint256 indexed gameId, address indexed winner, uint256 reward);
    event CommitMade(address indexed player, bytes32 commitHash);
    event StatsUpdated(address indexed player, uint256 wins, uint256 losses);

    // ============ Constructor ============
    
    constructor() ERC721("BattleCard V2", "BCARDV2") Ownable(msg.sender) {}

    // ============ Commit-Reveal Minting ============

    /**
     * @notice Commit to mint a card (step 1 of commit-reveal)
     * @param commitHash Hash of (secret + desired stats + address)
     */
    function commitMint(bytes32 commitHash) external {
        require(mintCommits[msg.sender].commitBlock == 0 || mintCommits[msg.sender].revealed, "Existing commit pending");
        
        mintCommits[msg.sender] = MintCommit({
            commitHash: commitHash,
            commitBlock: block.number,
            revealed: false
        });
        
        emit CommitMade(msg.sender, commitHash);
    }

    /**
     * @notice Reveal and mint card (step 2 of commit-reveal)
     * @param secret The secret used in the commit
     * @param desiredAttack Desired attack stat (will be adjusted by randomness)
     * @param desiredDefense Desired defense stat (will be adjusted by randomness)
     */
    function revealAndMint(
        bytes32 secret,
        uint256 desiredAttack,
        uint256 desiredDefense
    ) external payable nonReentrant returns (uint256) {
        MintCommit storage commit = mintCommits[msg.sender];
        
        require(commit.commitBlock > 0, "No commit found");
        require(!commit.revealed, "Already revealed");
        require(block.number > commit.commitBlock + COMMIT_REVEAL_DELAY, "Wait for reveal delay");
        require(msg.value >= mintFee, "Insufficient mint fee");
        
        // Verify commit
        bytes32 expectedHash = keccak256(abi.encodePacked(secret, desiredAttack, desiredDefense, msg.sender));
        require(commit.commitHash == expectedHash, "Invalid reveal");
        
        commit.revealed = true;
        
        // Generate pseudo-random variation using blockhash
        bytes32 randomSeed = keccak256(abi.encodePacked(
            blockhash(commit.commitBlock),
            secret,
            msg.sender,
            block.timestamp
        ));
        
        uint256 randomValue = uint256(randomSeed);
        
        // Calculate final stats with randomness (-10% to +10% variation)
        uint256 attackVariation = (randomValue % 21); // 0-20
        uint256 defenseVariation = ((randomValue >> 8) % 21); // 0-20
        
        uint256 finalAttack = _clampStat(desiredAttack + attackVariation - 10);
        uint256 finalDefense = _clampStat(desiredDefense + defenseVariation - 10);
        
        // Determine rarity based on stats
        Rarity rarity = _calculateRarity(finalAttack, finalDefense, randomValue);
        
        // Apply rarity bonus
        if (rarity == Rarity.Rare) {
            finalAttack = _clampStat(finalAttack + 5);
            finalDefense = _clampStat(finalDefense + 5);
        } else if (rarity == Rarity.Epic) {
            finalAttack = _clampStat(finalAttack + 10);
            finalDefense = _clampStat(finalDefense + 10);
        } else if (rarity == Rarity.Legendary) {
            finalAttack = _clampStat(finalAttack + 15);
            finalDefense = _clampStat(finalDefense + 15);
        }
        
        return _mintCard(finalAttack, finalDefense, rarity);
    }

    /**
     * @notice Simple mint (for testing/development - less secure)
     * @param attack Attack power (10-100)
     * @param defense Defense power (10-100)
     */
    function mintCard(uint256 attack, uint256 defense) external payable returns (uint256) {
        require(attack >= MIN_STAT && attack <= MAX_STAT, "Attack must be 10-100");
        require(defense >= MIN_STAT && defense <= MAX_STAT, "Defense must be 10-100");
        
        // Generate pseudo-random seed
        bytes32 randomSeed = keccak256(abi.encodePacked(
            blockhash(block.number - 1),
            msg.sender,
            block.timestamp,
            cardCounter
        ));
        uint256 randomValue = uint256(randomSeed);
        
        Rarity rarity = _calculateRarity(attack, defense, randomValue);
        
        return _mintCard(attack, defense, rarity);
    }

    // ============ Game Functions ============

    /**
     * @notice Join or create a game
     * @param cardId The card to use
     */
    function joinGame(uint256 cardId) external returns (uint256) {
        require(ownerOf(cardId) == msg.sender, "Not card owner");
        require(playerActiveGame[msg.sender] == 0, "Already in game");

        // Find available game
        uint256 gameId = _findAvailableGame();
        
        if (gameId == 0) {
            // Create new game
            gameCounter++;
            gameId = gameCounter;

            games[gameId] = Game({
                id: gameId,
                player1: msg.sender,
                player2: address(0),
                player1CardId: cardId,
                player2CardId: 0,
                player1Health: INITIAL_HEALTH,
                player2Health: INITIAL_HEALTH,
                currentTurn: msg.sender,
                winner: address(0),
                status: GameStatus.Waiting,
                createdAt: block.timestamp,
                lastActionAt: block.timestamp,
                turnTimeLimit: DEFAULT_TURN_TIME
            });

            playerActiveGame[msg.sender] = gameId;
            emit GameCreated(gameId, msg.sender, cardId);
        } else {
            // Join existing game
            Game storage game = games[gameId];
            game.player2 = msg.sender;
            game.player2CardId = cardId;
            game.status = GameStatus.Active;
            game.lastActionAt = block.timestamp;

            playerActiveGame[msg.sender] = gameId;
            emit PlayerJoined(gameId, msg.sender, cardId);
        }

        return gameId;
    }

    /**
     * @notice Execute an attack
     * @param gameId Game ID
     * @param opponent Opponent address
     */
    function attack(uint256 gameId, address opponent) external nonReentrant {
        Game storage game = games[gameId];

        require(game.status == GameStatus.Active, "Game not active");
        require(game.currentTurn == msg.sender, "Not your turn");
        require(_isValidOpponent(game, opponent), "Invalid opponent");

        // Check turn timeout
        if (block.timestamp > game.lastActionAt + game.turnTimeLimit) {
            _handleTimeout(gameId);
            return;
        }

        // Get cards
        (Card storage attackerCard, Card storage defenderCard) = _getCards(game, msg.sender);

        // Calculate damage with potential critical hit
        (uint256 damage, bool isCritical) = _calculateDamage(attackerCard, defenderCard);

        // Apply damage
        _applyDamage(game, opponent, damage);

        // Update last action time
        game.lastActionAt = block.timestamp;

        emit AttackExecuted(gameId, msg.sender, opponent, damage, isCritical);

        // Check for winner
        if (_checkWinner(game)) {
            _endGame(gameId, msg.sender);
        } else {
            // Switch turns
            game.currentTurn = opponent;
        }
    }

    /**
     * @notice Claim timeout victory
     * @param gameId Game ID
     */
    function claimTimeout(uint256 gameId) external {
        Game storage game = games[gameId];
        require(game.status == GameStatus.Active, "Game not active");
        require(game.player1 == msg.sender || game.player2 == msg.sender, "Not in game");
        require(game.currentTurn != msg.sender, "It's your turn");
        require(block.timestamp > game.lastActionAt + game.turnTimeLimit, "No timeout");

        _handleTimeout(gameId);
    }

    /**
     * @notice Leave/forfeit a game
     * @param gameId Game ID
     */
    function leaveGame(uint256 gameId) external {
        Game storage game = games[gameId];
        require(game.player1 == msg.sender || game.player2 == msg.sender, "Not in game");
        require(game.status == GameStatus.Waiting || game.status == GameStatus.Active, "Game ended");

        if (game.status == GameStatus.Waiting) {
            game.status = GameStatus.Cancelled;
            playerActiveGame[game.player1] = 0;
            emit GameEnded(gameId, address(0), 0);
        } else {
            address winner = game.player1 == msg.sender ? game.player2 : game.player1;
            _endGame(gameId, winner);
        }
    }

    // ============ View Functions ============

    function getPlayerCards(address player) external view returns (uint256[] memory) {
        return playerCards[player];
    }

    function getGameState(uint256 gameId) external view returns (
        address player1,
        address player2,
        uint256 player1Health,
        uint256 player2Health,
        address currentTurn,
        address winner,
        bool isActive
    ) {
        Game storage game = games[gameId];
        return (
            game.player1,
            game.player2,
            game.player1Health,
            game.player2Health,
            game.currentTurn,
            game.winner,
            game.status == GameStatus.Active
        );
    }

    function getCardDetails(uint256 cardId) external view returns (
        uint256 attack,
        uint256 defense,
        uint256 level,
        uint256 experience,
        uint256 wins,
        uint256 losses,
        Rarity rarity
    ) {
        Card storage card = cards[cardId];
        return (
            card.attack,
            card.defense,
            card.level,
            card.experience,
            card.wins,
            card.losses,
            card.rarity
        );
    }

    function getPlayerStats(address player) external view returns (
        uint256 totalGames,
        uint256 wins,
        uint256 losses,
        uint256 totalDamageDealt,
        uint256 cardsOwned,
        uint256 rank
    ) {
        PlayerStats storage stats = playerStats[player];
        return (
            stats.totalGames,
            stats.wins,
            stats.losses,
            stats.totalDamageDealt,
            stats.cardsOwned,
            stats.rank
        );
    }

    function getLeaderboard(uint256 offset, uint256 limit) external view returns (
        address[] memory players,
        uint256[] memory wins
    ) {
        uint256 end = offset + limit;
        if (end > leaderboard.length) end = leaderboard.length;
        
        uint256 length = end > offset ? end - offset : 0;
        players = new address[](length);
        wins = new uint256[](length);
        
        for (uint256 i = 0; i < length; i++) {
            players[i] = leaderboard[offset + i];
            wins[i] = playerStats[leaderboard[offset + i]].wins;
        }
        
        return (players, wins);
    }

    function totalCards() external view returns (uint256) {
        return cardCounter;
    }

    function totalGames() external view returns (uint256) {
        return gameCounter;
    }

    // ============ Admin Functions ============

    function setMintFee(uint256 _fee) external onlyOwner {
        mintFee = _fee;
    }

    function withdraw() external onlyOwner {
        payable(owner()).transfer(address(this).balance);
    }

    // ============ Internal Functions ============

    function _mintCard(uint256 attack, uint256 defense, Rarity rarity) internal returns (uint256) {
        cardCounter++;
        uint256 newCardId = cardCounter;

        cards[newCardId] = Card({
            id: newCardId,
            attack: attack,
            defense: defense,
            level: 1,
            experience: 0,
            wins: 0,
            losses: 0,
            rarity: rarity
        });

        playerCards[msg.sender].push(newCardId);
        playerStats[msg.sender].cardsOwned++;
        
        _safeMint(msg.sender, newCardId);

        emit CardMinted(newCardId, msg.sender, attack, defense, rarity);
        return newCardId;
    }

    function _clampStat(uint256 stat) internal pure returns (uint256) {
        if (stat < MIN_STAT) return MIN_STAT;
        if (stat > MAX_STAT) return MAX_STAT;
        return stat;
    }

    function _calculateRarity(uint256 attack, uint256 defense, uint256 randomValue) internal pure returns (Rarity) {
        uint256 totalStats = attack + defense;
        uint256 rarityRoll = randomValue % 1000;
        
        if (totalStats >= 180 && rarityRoll < 50) return Rarity.Legendary; // 5% chance if high stats
        if (totalStats >= 150 && rarityRoll < 150) return Rarity.Epic;     // 15% chance if good stats
        if (totalStats >= 120 && rarityRoll < 350) return Rarity.Rare;     // 35% chance if decent stats
        return Rarity.Common;
    }

    function _findAvailableGame() internal view returns (uint256) {
        for (uint256 i = gameCounter; i > 0 && i > gameCounter - 50; i--) {
            if (games[i].status == GameStatus.Waiting && games[i].player1 != msg.sender) {
                return i;
            }
        }
        return 0;
    }

    function _isValidOpponent(Game storage game, address opponent) internal view returns (bool) {
        return (game.player1 == msg.sender && game.player2 == opponent) ||
               (game.player2 == msg.sender && game.player1 == opponent);
    }

    function _getCards(Game storage game, address attacker) internal view returns (Card storage, Card storage) {
        if (game.player1 == attacker) {
            return (cards[game.player1CardId], cards[game.player2CardId]);
        }
        return (cards[game.player2CardId], cards[game.player1CardId]);
    }

    function _calculateDamage(Card storage attackerCard, Card storage defenderCard) internal view returns (uint256 damage, bool isCritical) {
        // Base damage calculation with level bonus
        uint256 attackPower = attackerCard.attack + (attackerCard.level * 2);
        uint256 defensePower = defenderCard.defense + (defenderCard.level);
        
        // Critical hit check (10% base + 1% per level)
        uint256 critChance = 100 + (attackerCard.level * 10);
        uint256 critRoll = uint256(keccak256(abi.encodePacked(block.timestamp, msg.sender, block.prevrandao))) % 1000;
        
        isCritical = critRoll < critChance;
        
        if (attackPower > defensePower / 2) {
            damage = attackPower - (defensePower / 2);
        } else {
            damage = 1;
        }
        
        // Apply critical multiplier (1.5x)
        if (isCritical) {
            damage = (damage * 15) / 10;
        }
        
        // Minimum damage is 1
        if (damage == 0) damage = 1;
        
        return (damage, isCritical);
    }

    function _applyDamage(Game storage game, address target, uint256 damage) internal {
        if (game.player1 == target) {
            game.player1Health = game.player1Health > damage ? game.player1Health - damage : 0;
        } else {
            game.player2Health = game.player2Health > damage ? game.player2Health - damage : 0;
        }
        
        playerStats[msg.sender].totalDamageDealt += damage;
    }

    function _checkWinner(Game storage game) internal view returns (bool) {
        return game.player1Health == 0 || game.player2Health == 0;
    }

    function _handleTimeout(uint256 gameId) internal {
        Game storage game = games[gameId];
        // The player who didn't timeout wins
        address winner = game.currentTurn == game.player1 ? game.player2 : game.player1;
        game.status = GameStatus.TimedOut;
        _endGame(gameId, winner);
    }

    function _endGame(uint256 gameId, address winner) internal {
        Game storage game = games[gameId];
        
        game.winner = winner;
        if (game.status != GameStatus.TimedOut) {
            game.status = GameStatus.Completed;
        }
        
        address loser = winner == game.player1 ? game.player2 : game.player1;
        
        // Update player stats
        playerStats[winner].wins++;
        playerStats[winner].totalGames++;
        playerStats[loser].losses++;
        playerStats[loser].totalGames++;
        
        // Update card stats and XP
        uint256 winnerCardId = winner == game.player1 ? game.player1CardId : game.player2CardId;
        uint256 loserCardId = winner == game.player1 ? game.player2CardId : game.player1CardId;
        
        cards[winnerCardId].wins++;
        cards[winnerCardId].experience += XP_PER_WIN;
        cards[loserCardId].losses++;
        cards[loserCardId].experience += XP_PER_LOSS;
        
        // Check for level ups
        _checkLevelUp(winnerCardId);
        _checkLevelUp(loserCardId);
        
        // Update leaderboard
        _updateLeaderboard(winner);
        
        // Clear active games
        playerActiveGame[game.player1] = 0;
        playerActiveGame[game.player2] = 0;
        
        emit GameEnded(gameId, winner, 0);
        emit StatsUpdated(winner, playerStats[winner].wins, playerStats[winner].losses);
        emit StatsUpdated(loser, playerStats[loser].wins, playerStats[loser].losses);
    }

    function _checkLevelUp(uint256 cardId) internal {
        Card storage card = cards[cardId];
        
        while (card.level < MAX_LEVEL && card.experience >= XP_FOR_LEVEL_UP) {
            card.experience -= XP_FOR_LEVEL_UP;
            card.level++;
            
            // Stats boost on level up
            card.attack = _clampStat(card.attack + 1);
            card.defense = _clampStat(card.defense + 1);
            
            emit CardLevelUp(cardId, card.level);
        }
    }

    function _updateLeaderboard(address player) internal {
        uint256 currentPos = leaderboardPosition[player];
        uint256 wins = playerStats[player].wins;
        
        if (currentPos == 0) {
            // New player
            if (leaderboard.length < 100) {
                leaderboard.push(player);
                leaderboardPosition[player] = leaderboard.length;
                playerStats[player].rank = leaderboard.length;
            } else if (wins > playerStats[leaderboard[99]].wins) {
                // Replace last player
                leaderboardPosition[leaderboard[99]] = 0;
                leaderboard[99] = player;
                leaderboardPosition[player] = 100;
                playerStats[player].rank = 100;
            }
        }
        
        // Bubble up
        currentPos = leaderboardPosition[player];
        while (currentPos > 1) {
            uint256 aboveIndex = currentPos - 2;
            if (wins > playerStats[leaderboard[aboveIndex]].wins) {
                // Swap
                address above = leaderboard[aboveIndex];
                leaderboard[aboveIndex] = player;
                leaderboard[currentPos - 1] = above;
                leaderboardPosition[player] = currentPos - 1;
                leaderboardPosition[above] = currentPos;
                playerStats[player].rank = currentPos - 1;
                playerStats[above].rank = currentPos;
                currentPos--;
            } else {
                break;
            }
        }
    }
}
