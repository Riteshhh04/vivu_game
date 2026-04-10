// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/**
 * @title BattleGame
 * @notice NFT Card Battle Game - Mint cards and battle opponents
 * @dev Combines ERC721 NFT functionality with battle mechanics
 */
contract BattleGame is ERC721, Ownable, ReentrancyGuard {
    // Card structure
    struct Card {
        uint256 id;
        uint256 attack;
        uint256 defense;
        uint256 health;
        address owner;
    }

    // Game structure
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
        bool isActive;
    }

    // State variables
    uint256 public cardCounter;
    uint256 public gameCounter;
    uint256 public constant INITIAL_HEALTH = 100;
    uint256 public constant MIN_STAT = 10;
    uint256 public constant MAX_STAT = 100;

    // Mappings
    mapping(uint256 => Card) public cards;
    mapping(uint256 => Game) public games;
    mapping(address => uint256[]) public playerCards;
    mapping(address => uint256) public playerActiveGame;

    // Events
    event CardMinted(uint256 indexed cardId, address indexed owner, uint256 attack, uint256 defense);
    event GameCreated(uint256 indexed gameId, address indexed player1, uint256 cardId);
    event PlayerJoined(uint256 indexed gameId, address indexed player2, uint256 cardId);
    event AttackExecuted(uint256 indexed gameId, address indexed attacker, address indexed defender, uint256 damage);
    event GameEnded(uint256 indexed gameId, address indexed winner);

    constructor() ERC721("BattleCard", "BCARD") Ownable(msg.sender) {}

    /**
     * @notice Mint a new battle card with specified attack and defense
     * @param attack The attack power of the card (10-100)
     * @param defense The defense power of the card (10-100)
     * @return The ID of the newly minted card
     */
    function mintCard(uint256 attack, uint256 defense) external returns (uint256) {
        require(attack >= MIN_STAT && attack <= MAX_STAT, "Attack must be between 10-100");
        require(defense >= MIN_STAT && defense <= MAX_STAT, "Defense must be between 10-100");

        cardCounter++;
        uint256 newCardId = cardCounter;

        cards[newCardId] = Card({
            id: newCardId,
            attack: attack,
            defense: defense,
            health: INITIAL_HEALTH,
            owner: msg.sender
        });

        playerCards[msg.sender].push(newCardId);
        _safeMint(msg.sender, newCardId);

        emit CardMinted(newCardId, msg.sender, attack, defense);
        return newCardId;
    }

    /**
     * @notice Get all cards owned by a player
     * @param player The address of the player
     * @return Array of card IDs owned by the player
     */
    function getPlayerCards(address player) external view returns (uint256[] memory) {
        return playerCards[player];
    }

    /**
     * @notice Join a game with a specific card
     * @param cardId The ID of the card to use in the game
     * @return The game ID
     */
    function joinGame(uint256 cardId) external returns (uint256) {
        require(ownerOf(cardId) == msg.sender, "You don't own this card");
        require(playerActiveGame[msg.sender] == 0, "Already in a game");

        // Find an available game or create a new one
        uint256 availableGameId = 0;
        for (uint256 i = 1; i <= gameCounter; i++) {
            if (games[i].isActive && games[i].player2 == address(0) && games[i].player1 != msg.sender) {
                availableGameId = i;
                break;
            }
        }

        if (availableGameId == 0) {
            // Create a new game
            gameCounter++;
            availableGameId = gameCounter;

            games[availableGameId] = Game({
                id: availableGameId,
                player1: msg.sender,
                player2: address(0),
                player1CardId: cardId,
                player2CardId: 0,
                player1Health: INITIAL_HEALTH,
                player2Health: INITIAL_HEALTH,
                currentTurn: msg.sender,
                winner: address(0),
                isActive: true
            });

            playerActiveGame[msg.sender] = availableGameId;
            emit GameCreated(availableGameId, msg.sender, cardId);
        } else {
            // Join existing game
            games[availableGameId].player2 = msg.sender;
            games[availableGameId].player2CardId = cardId;

            playerActiveGame[msg.sender] = availableGameId;
            emit PlayerJoined(availableGameId, msg.sender, cardId);
        }

        return availableGameId;
    }

    /**
     * @notice Execute an attack in a game
     * @param gameId The ID of the game
     * @param opponent The address of the opponent
     */
    function attack(uint256 gameId, address opponent) external nonReentrant {
        Game storage game = games[gameId];

        require(game.isActive, "Game is not active");
        require(game.winner == address(0), "Game already ended");
        require(game.currentTurn == msg.sender, "Not your turn");
        require(
            (game.player1 == msg.sender && game.player2 == opponent) ||
            (game.player2 == msg.sender && game.player1 == opponent),
            "Invalid opponent"
        );

        // Get attacker and defender card IDs
        uint256 attackerCardId;
        uint256 defenderCardId;

        if (game.player1 == msg.sender) {
            attackerCardId = game.player1CardId;
            defenderCardId = game.player2CardId;
        } else {
            attackerCardId = game.player2CardId;
            defenderCardId = game.player1CardId;
        }

        // Calculate damage: attack - (defense / 2), minimum 1
        Card storage attackerCard = cards[attackerCardId];
        Card storage defenderCard = cards[defenderCardId];

        uint256 damage = attackerCard.attack > (defenderCard.defense / 2)
            ? attackerCard.attack - (defenderCard.defense / 2)
            : 1;

        // Apply damage
        if (game.player1 == opponent) {
            game.player1Health = game.player1Health > damage ? game.player1Health - damage : 0;

            if (game.player1Health == 0) {
                game.winner = msg.sender;
                game.isActive = false;
                playerActiveGame[game.player1] = 0;
                playerActiveGame[game.player2] = 0;
                emit GameEnded(gameId, msg.sender);
            }
        } else {
            game.player2Health = game.player2Health > damage ? game.player2Health - damage : 0;

            if (game.player2Health == 0) {
                game.winner = msg.sender;
                game.isActive = false;
                playerActiveGame[game.player1] = 0;
                playerActiveGame[game.player2] = 0;
                emit GameEnded(gameId, msg.sender);
            }
        }

        // Switch turns
        if (game.isActive) {
            game.currentTurn = opponent;
        }

        emit AttackExecuted(gameId, msg.sender, opponent, damage);
    }

    /**
     * @notice Get the current state of a game
     * @param gameId The ID of the game
     * @return player1 Address of player 1
     * @return player2 Address of player 2
     * @return player1Health Current health of player 1
     * @return player2Health Current health of player 2
     * @return currentTurn Address of the player whose turn it is
     * @return winner Address of the winner (zero if no winner yet)
     * @return isActive Whether the game is still active
     */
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
            game.isActive
        );
    }

    /**
     * @notice Leave a game (forfeit)
     * @param gameId The ID of the game to leave
     */
    function leaveGame(uint256 gameId) external {
        Game storage game = games[gameId];

        require(game.isActive, "Game is not active");
        require(game.player1 == msg.sender || game.player2 == msg.sender, "Not in this game");

        address opponent = game.player1 == msg.sender ? game.player2 : game.player1;

        game.winner = opponent;
        game.isActive = false;
        playerActiveGame[game.player1] = 0;
        if (game.player2 != address(0)) {
            playerActiveGame[game.player2] = 0;
        }

        emit GameEnded(gameId, opponent);
    }

    /**
     * @notice Get total number of cards minted
     * @return Total card count
     */
    function totalCards() external view returns (uint256) {
        return cardCounter;
    }

    /**
     * @notice Get total number of games created
     * @return Total game count
     */
    function totalGames() external view returns (uint256) {
        return gameCounter;
    }
}
