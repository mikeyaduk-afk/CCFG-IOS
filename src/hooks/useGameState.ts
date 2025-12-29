import { useState, useCallback, useEffect } from 'react';
import { 
  Card, 
  CardType, 
  DeckConfig, 
  GameState, 
  GameMode,
  BOARD_LAYOUT, 
  ACTION_CARDS
} from '@/types/game';

function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

function createDeck(config: DeckConfig): CardType[] {
  const deck: CardType[] = [];
  
  for (let i = 0; i < config.pathway; i++) deck.push('pathway');
  for (let i = 0; i < config.sheriff; i++) deck.push('sheriff');
  for (let i = 0; i < config.draw; i++) deck.push('draw');
  for (let i = 0; i < config.drink; i++) deck.push('drink');
  for (let i = 0; i < config.stickem; i++) deck.push('stickem');
  for (let i = 0; i < config.lasso; i++) deck.push('lasso');
  for (let i = 0; i < config.ride; i++) deck.push('ride');
  
  return shuffleArray(deck);
}

function isCustomDeck(config: DeckConfig): boolean {
  // Check if this matches any preset deck
  const presets = [
    { pathway: 30, sheriff: 7, draw: 3, drink: 3, stickem: 3, lasso: 3, ride: 3 }, // classic
    { pathway: 30, sheriff: 6, draw: 3, drink: 8, stickem: 3, lasso: 3, ride: 3 }, // drinking
    { pathway: 30, sheriff: 16, draw: 3, drink: 3, stickem: 3, lasso: 3, ride: 3 }, // law
    { pathway: 30, sheriff: 8, draw: 8, drink: 0, stickem: 0, lasso: 0, ride: 0 }, // luck
  ];
  
  return !presets.some(preset => 
    preset.pathway === config.pathway &&
    preset.sheriff === config.sheriff &&
    preset.draw === config.draw &&
    preset.drink === config.drink &&
    preset.stickem === config.stickem &&
    preset.lasso === config.lasso &&
    preset.ride === config.ride
  );
}

function getRandomNonPathwayCard(config: DeckConfig, excludeTypes: CardType[] = []): CardType {
  // Build weighted list of non-pathway cards
  const nonPathwayCards: { type: CardType; weight: number }[] = [];
  if (config.sheriff > 0 && !excludeTypes.includes('sheriff')) nonPathwayCards.push({ type: 'sheriff' as CardType, weight: config.sheriff });
  if (config.draw > 0 && !excludeTypes.includes('draw')) nonPathwayCards.push({ type: 'draw' as CardType, weight: config.draw });
  if (config.drink > 0 && !excludeTypes.includes('drink')) nonPathwayCards.push({ type: 'drink' as CardType, weight: config.drink });
  if (config.stickem > 0 && !excludeTypes.includes('stickem')) nonPathwayCards.push({ type: 'stickem' as CardType, weight: config.stickem });
  if (config.lasso > 0 && !excludeTypes.includes('lasso')) nonPathwayCards.push({ type: 'lasso' as CardType, weight: config.lasso });
  if (config.ride > 0 && !excludeTypes.includes('ride')) nonPathwayCards.push({ type: 'ride' as CardType, weight: config.ride });
  
  const totalWeight = nonPathwayCards.reduce((sum, c) => sum + c.weight, 0);
  if (totalWeight === 0) return 'pathway'; // Fallback if all excluded
  
  let random = Math.random() * totalWeight;
  for (const card of nonPathwayCards) {
    random -= card.weight;
    if (random <= 0) return card.type;
  }
  
  return nonPathwayCards[nonPathwayCards.length - 1].type;
}

const MAX_TRAIL_CARDS = 8;

function applySheriffRules(cards: Card[], config: DeckConfig, startingPlayer: 1 | 2 = 1): Card[] {
  const isCustom = isCustomDeck(config);
  if (isCustom) return cards;
  
  const result = [...cards.map(c => ({ ...c }))];
  
  // Rule 1: Half chance of sheriff on BOTH players' starting positions
  // Player 1 starts at row 6 (bottom), Player 2 starts at row 0 (top)
  // Both positions should have reduced Sheriff chance
  const startingRows = [0, 6]; // Both starting positions
  startingRows.forEach(startingRow => {
    const startRowCards = result.filter(c => c.position.row === startingRow);
    startRowCards.forEach(card => {
      if (card.type === 'sheriff') {
        // 50% chance to replace sheriff with non-sheriff
        if (Math.random() < 0.5) {
          const cardIndex = result.findIndex(c => c.id === card.id);
          result[cardIndex] = {
            ...result[cardIndex],
            type: getRandomNonPathwayCard(config, ['sheriff']),
          };
        }
      }
    });
  });
  
  // Rule 2: Row of 2 cards (rows 1 and 5) - no 2 sheriffs next to each other
  [1, 5].forEach(rowIndex => {
    const rowCards = result.filter(c => c.position.row === rowIndex);
    if (rowCards.length === 2 && rowCards[0].type === 'sheriff' && rowCards[1].type === 'sheriff') {
      // Replace one of them randomly
      const indexToReplace = Math.random() < 0.5 ? 0 : 1;
      const cardToReplace = rowCards[indexToReplace];
      const cardIndex = result.findIndex(c => c.id === cardToReplace.id);
      result[cardIndex] = {
        ...result[cardIndex],
        type: getRandomNonPathwayCard(config, ['sheriff']),
      };
    }
  });
  
  // Rule 3: Row of 3 cards (rows 2 and 4) - max 2 sheriffs (no 3 in a row)
  [2, 4].forEach(rowIndex => {
    const rowCards = result.filter(c => c.position.row === rowIndex);
    const sheriffCount = rowCards.filter(c => c.type === 'sheriff').length;
    if (sheriffCount === 3) {
      // Replace one sheriff randomly
      const sheriffCards = rowCards.filter(c => c.type === 'sheriff');
      const cardToReplace = sheriffCards[Math.floor(Math.random() * sheriffCards.length)];
      const cardIndex = result.findIndex(c => c.id === cardToReplace.id);
      result[cardIndex] = {
        ...result[cardIndex],
        type: getRandomNonPathwayCard(config, ['sheriff']),
      };
    }
  });
  
  // Rule 4: Row of 4 cards (row 3) - max 3 sheriffs (no 4 sheriffs)
  const row3Cards = result.filter(c => c.position.row === 3);
  const row3SheriffCount = row3Cards.filter(c => c.type === 'sheriff').length;
  if (row3SheriffCount === 4) {
    // Replace one sheriff randomly
    const sheriffCards = row3Cards.filter(c => c.type === 'sheriff');
    const cardToReplace = sheriffCards[Math.floor(Math.random() * sheriffCards.length)];
    const cardIndex = result.findIndex(c => c.id === cardToReplace.id);
    result[cardIndex] = {
      ...result[cardIndex],
      type: getRandomNonPathwayCard(config, ['sheriff']),
    };
  }
  
  return result;
}

function generateBoardCards(config: DeckConfig, enforceTrailLimit: boolean = true, startingPlayer: 1 | 2 = 1): Card[] {
  const deck = createDeck(config);
  let cards: Card[] = [];
  let cardIndex = 0;
  
  BOARD_LAYOUT.forEach((cardsInRow, rowIndex) => {
    for (let col = 0; col < cardsInRow; col++) {
      cards.push({
        id: `card-${rowIndex}-${col}`,
        type: deck[cardIndex % deck.length],
        isFlipped: false,
        position: { row: rowIndex, col },
      });
      cardIndex++;
    }
  });
  
  // Skip limits for custom decks
  if (isCustomDeck(config)) {
    return cards;
  }
  
  // Apply trail limit for non-custom decks
  if (enforceTrailLimit) {
    const trailCardIndices = cards
      .map((card, index) => ({ card, index }))
      .filter(({ card }) => card.type === 'pathway')
      .map(({ index }) => index);
    
    if (trailCardIndices.length > MAX_TRAIL_CARDS) {
      const shuffledIndices = shuffleArray([...trailCardIndices]);
      const indicesToReplace = shuffledIndices.slice(MAX_TRAIL_CARDS);
      
      for (const index of indicesToReplace) {
        cards[index] = {
          ...cards[index],
          type: getRandomNonPathwayCard(config),
        };
      }
    }
  }
  
  // Apply sheriff placement rules
  cards = applySheriffRules(cards, config, startingPlayer);
  
  return cards;
}

function getValidMoves(cards: Card[], currentPlayer: 1 | 2, lastFlippedCardId: string | null): string[] {
  const validMoves: string[] = [];
  
  if (!lastFlippedCardId) {
    const startRow = currentPlayer === 1 ? 6 : 0;
    cards.forEach(card => {
      if (card.position.row === startRow && !card.isFlipped) {
        validMoves.push(card.id);
      }
    });
    return validMoves;
  }
  
  const lastCard = cards.find(c => c.id === lastFlippedCardId);
  if (!lastCard) return [];
  
  const { row, col } = lastCard.position;
  const direction = currentPlayer === 1 ? -1 : 1;
  const nextRow = row + direction;
  
  if (nextRow < 0 || nextRow > 6) {
    return [];
  }
  
  const currentRowSize = BOARD_LAYOUT[row];
  const nextRowSize = BOARD_LAYOUT[nextRow];
  
  if (col > 0) {
    const leftCard = cards.find(c => c.position.row === row && c.position.col === col - 1);
    if (leftCard && !leftCard.isFlipped) {
      validMoves.push(leftCard.id);
    }
  }
  if (col + 1 < currentRowSize) {
    const rightCard = cards.find(c => c.position.row === row && c.position.col === col + 1);
    if (rightCard && !rightCard.isFlipped) {
      validMoves.push(rightCard.id);
    }
  }
  
  const forwardCols: number[] = [];
  
  if (nextRowSize < currentRowSize) {
    if (col >= 0 && col < nextRowSize) forwardCols.push(col);
    if (col > 0 && col - 1 >= 0 && col - 1 < nextRowSize) forwardCols.push(col - 1);
  } else if (nextRowSize > currentRowSize) {
    if (col >= 0 && col < nextRowSize) forwardCols.push(col);
    if (col + 1 < nextRowSize) forwardCols.push(col + 1);
  } else {
    if (col >= 0 && col < nextRowSize) forwardCols.push(col);
  }
  
  const uniqueForwardCols = [...new Set(forwardCols)];
  uniqueForwardCols.forEach(c => {
    const nextCard = cards.find(card => card.position.row === nextRow && card.position.col === c);
    if (nextCard && !nextCard.isFlipped) {
      validMoves.push(nextCard.id);
    }
  });
  
  return [...new Set(validMoves)];
}

function createInitialState(deckConfig: DeckConfig, startingPlayer: 1 | 2 = 1): GameState {
  const cards = generateBoardCards(deckConfig, true, startingPlayer);
  return {
    cards,
    currentPlayer: startingPlayer,
    validMoves: getValidMoves(cards, startingPlayer, null),
    selectedCard: null,
    revealedActionCard: null,
    gameOver: false,
    winner: null,
    lastFlippedCardId: null,
    showingVictoryPath: false,
    showingLossPath: false,
    victoryPathCards: [],
    lossPathCards: [],
    isResetting: false,
  };
}

export function useGameState(deckConfig: DeckConfig, gameMode: GameMode = 'classic') {
  const [gameState, setGameState] = useState<GameState>(() => createInitialState(deckConfig));
  const [pendingVictory, setPendingVictory] = useState<{ winner: 1 | 2; pathCards: string[] } | null>(null);
  const [pendingLoss, setPendingLoss] = useState<{ nextPlayer: 1 | 2; pathCards: string[]; discardSheriff?: boolean } | null>(null);
  const [discardedCardTypes, setDiscardedCardTypes] = useState<CardType[]>([]);

  // Handle victory path animation delay (2 seconds)
  useEffect(() => {
    if (pendingVictory) {
      const timer = setTimeout(() => {
        setGameState(prev => ({
          ...prev,
          gameOver: true,
          showingVictoryPath: false,
        }));
        setPendingVictory(null);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [pendingVictory]);

  // Handle loss path animation - show path, flip back, then regenerate
  useEffect(() => {
    if (!pendingLoss) return;
    
    // Capture values at effect start to avoid stale closures
    const { nextPlayer, discardSheriff, pathCards } = pendingLoss;
    
    // Step 0: Immediately reveal all cards when loss path is shown
    const revealTimer = setTimeout(() => {
      setGameState(prev => ({
        ...prev,
        cards: prev.cards.map(card => ({ ...card, isFlipped: true })),
      }));
    }, 100); // Small delay to ensure loss path highlight is visible first
    
    // Step 1: Show loss path for 1.5 seconds, then start flipping cards back
    const step1Timer = setTimeout(() => {
      // Flip all cards back - keep the SAME card types, just flip them face-down
      setGameState(prev => ({
        ...prev,
        cards: prev.cards.map(card => ({ ...card, isFlipped: false })),
        showingLossPath: false,
        lossPathCards: [],
        isResetting: true,
      }));
    }, 1500);

    // Step 2: After flip animation fully completes (cards showing backs), swap in new cards
    const step2Timer = setTimeout(() => {
      // Track discarded sheriffs now (after the popup has been dismissed and path shown)
      if (discardSheriff) {
        setDiscardedCardTypes(prev => [...prev, 'sheriff']);
      }
      
      // Create modified config excluding discarded cards
      const modifiedConfig = { ...deckConfig };
      const currentDiscardCount = discardedCardTypes.length;
      const totalDiscards = currentDiscardCount + (discardSheriff ? 1 : 0);
      modifiedConfig.sheriff = Math.max(0, deckConfig.sheriff - totalDiscards);
      
      // Generate new cards (all face-down) with sheriff rules for the next player
      const newCards = generateBoardCards(modifiedConfig, true, nextPlayer);
      const newValidMoves = getValidMoves(newCards, nextPlayer, null);
      
      setGameState(prev => ({
        ...prev,
        cards: newCards,
        currentPlayer: nextPlayer,
        validMoves: newValidMoves,
        lastFlippedCardId: null,
        isResetting: false,
      }));
      setPendingLoss(null);
    }, 2200); // 1500ms for path + 700ms for flip animation to fully complete
    
    return () => {
      clearTimeout(revealTimer);
      clearTimeout(step1Timer);
      clearTimeout(step2Timer);
    };
  }, [pendingLoss, deckConfig, discardedCardTypes.length]);

  const flipCard = useCallback((cardId: string) => {
    setGameState(prev => {
      if (prev.gameOver || prev.revealedActionCard || prev.showingVictoryPath || prev.showingLossPath) return prev;
      if (!prev.validMoves.includes(cardId)) return prev;
      
      const cardIndex = prev.cards.findIndex(c => c.id === cardId);
      if (cardIndex === -1 || prev.cards[cardIndex].isFlipped) return prev;
      
      const newCards = [...prev.cards];
      newCards[cardIndex] = { ...newCards[cardIndex], isFlipped: true };
      
      const flippedCard = newCards[cardIndex];
      
      // Check for reaching the end row
      const endRow = prev.currentPlayer === 1 ? 0 : 6;
      if (flippedCard.position.row === endRow) {
        // Get all flipped cards for path display
        const pathCards = newCards
          .filter(c => c.isFlipped)
          .map(c => c.id);
        
        // If last card is a sheriff, show the popup first, then show loss path after tap
        if (flippedCard.type === 'sheriff') {
          return {
            ...prev,
            cards: newCards,
            revealedActionCard: flippedCard,
            lastFlippedCardId: cardId,
            validMoves: [],
          };
        }
        
        // If last card is an action, must win the action to win the game
        if (ACTION_CARDS.includes(flippedCard.type as any)) {
          return {
            ...prev,
            cards: newCards,
            revealedActionCard: flippedCard,
            lastFlippedCardId: cardId,
            validMoves: [],
          };
        }
        
        // Pathway card - normal win
        setPendingVictory({ winner: prev.currentPlayer, pathCards });
        
        return {
          ...prev,
          cards: newCards,
          winner: prev.currentPlayer,
          lastFlippedCardId: cardId,
          validMoves: [],
          showingVictoryPath: true,
          victoryPathCards: pathCards,
        };
      }
      
      if (ACTION_CARDS.includes(flippedCard.type as any)) {
        return {
          ...prev,
          cards: newCards,
          revealedActionCard: flippedCard,
          lastFlippedCardId: cardId,
          validMoves: [],
        };
      }
      
      if (flippedCard.type === 'sheriff') {
        return {
          ...prev,
          cards: newCards,
          revealedActionCard: flippedCard,
          lastFlippedCardId: null,
          validMoves: [],
        };
      }
      
      const newValidMoves = getValidMoves(newCards, prev.currentPlayer, cardId);
      
      return {
        ...prev,
        cards: newCards,
        lastFlippedCardId: cardId,
        validMoves: newValidMoves,
      };
    });
  }, []);

  const claimAction = useCallback((player: 1 | 2) => {
    setGameState(prev => {
      if (!prev.revealedActionCard) return prev;
      
      const isSheriff = prev.revealedActionCard.type === 'sheriff';
      
      const resetCards = prev.cards.map(card => ({
        ...card,
        isFlipped: false,
      }));
      
      if (isSheriff) {
        const nextPlayer = prev.currentPlayer === 1 ? 2 : 1;
        
        // Show red path for sheriff ending turn
        const lossPathCards = prev.cards
          .filter(c => c.isFlipped)
          .map(c => c.id);
        
        // Check if sheriff was on end row - this is a "didn't quite make it" loss
        const endRow = prev.currentPlayer === 1 ? 0 : 6;
        const isOnEndRow = prev.revealedActionCard.position.row === endRow;
        
        // In law mode, sheriff gets discarded
        const discardSheriff = gameMode === 'law';
        
        setPendingLoss({ nextPlayer, pathCards: lossPathCards, discardSheriff });
        
        return {
          ...prev,
          revealedActionCard: null,
          validMoves: [],
          showingLossPath: true,
          lossPathCards,
        };
      }
      
      // Check if this action was on the final row (potential win)
      const endRow = prev.currentPlayer === 1 ? 0 : 6;
      const isOnEndRow = prev.revealedActionCard.position.row === endRow;
      
      if (player === prev.currentPlayer) {
        // Winner of the action
        if (isOnEndRow) {
          // Won the action on the final row = WIN THE GAME
          const victoryPathCards = prev.cards
            .filter(c => c.isFlipped)
            .map(c => c.id);
          
          setPendingVictory({ winner: prev.currentPlayer, pathCards: victoryPathCards });
          
          return {
            ...prev,
            revealedActionCard: null,
            winner: prev.currentPlayer,
            validMoves: [],
            showingVictoryPath: true,
            victoryPathCards,
          };
        }
        
        // Not on end row - continue playing
        const newValidMoves = getValidMoves(prev.cards, prev.currentPlayer, prev.lastFlippedCardId);
        return {
          ...prev,
          revealedActionCard: null,
          validMoves: newValidMoves,
        };
      } else {
        // Loser - show red path then reset
        const lossPathCards = prev.cards
          .filter(c => c.isFlipped)
          .map(c => c.id);
        
        setPendingLoss({ nextPlayer: player, pathCards: lossPathCards });
        
        return {
          ...prev,
          revealedActionCard: null,
          validMoves: [],
          showingLossPath: true,
          lossPathCards,
        };
      }
    });
  }, [gameMode]);

  const resetGame = useCallback((startingPlayer: 1 | 2 = 1, newConfig?: DeckConfig) => {
    const configToUse = newConfig || deckConfig;
    setGameState(createInitialState(configToUse, startingPlayer));
    setDiscardedCardTypes([]);
  }, [deckConfig]);

  const remainingSheriffs = deckConfig.sheriff - discardedCardTypes.filter(t => t === 'sheriff').length;

  return {
    gameState,
    flipCard,
    claimAction,
    resetGame,
    remainingSheriffs,
  };
}
