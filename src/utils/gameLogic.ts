import {
  Card,
  CardType,
  DeckConfig,
  GameState,
  BOARD_LAYOUT,
  ACTION_CARDS
} from '@/types/game';

/**
 * Shuffle an array using Fisher-Yates algorithm
 */
export function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

/**
 * Create a deck of cards based on the config
 */
export function createDeck(config: DeckConfig): CardType[] {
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

/**
 * Generate board cards from config
 */
export function generateBoardCards(config: DeckConfig): Card[] {
  const deck = createDeck(config);
  const cards: Card[] = [];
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
  
  return cards;
}

/**
 * Calculate valid moves based on current game state
 */
export function getValidMoves(cards: Card[], currentPlayer: 1 | 2, lastFlippedCardId: string | null): string[] {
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
  
  // Check left and right in current row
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
  
  // Check forward moves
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

/**
 * Create initial game state
 */
export function createInitialGameState(deckConfig: DeckConfig, startingPlayer: 1 | 2 = 1): GameState {
  const cards = generateBoardCards(deckConfig);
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

/**
 * Process a card flip and return the new game state
 */
export function processCardFlip(state: GameState, cardId: string): GameState {
  if (state.gameOver || state.revealedActionCard || state.showingVictoryPath || state.showingLossPath) {
    return state;
  }
  if (!state.validMoves.includes(cardId)) {
    return state;
  }
  
  const cardIndex = state.cards.findIndex(c => c.id === cardId);
  if (cardIndex === -1 || state.cards[cardIndex].isFlipped) {
    return state;
  }
  
  const newCards = [...state.cards];
  newCards[cardIndex] = { ...newCards[cardIndex], isFlipped: true };
  
  const flippedCard = newCards[cardIndex];
  
  // Check for reaching the end row
  const endRow = state.currentPlayer === 1 ? 0 : 6;
  if (flippedCard.position.row === endRow) {
    const pathCards = newCards.filter(c => c.isFlipped).map(c => c.id);
    
    // Sheriff on end row - show popup
    if (flippedCard.type === 'sheriff') {
      return {
        ...state,
        cards: newCards,
        revealedActionCard: flippedCard,
        lastFlippedCardId: cardId,
        validMoves: [],
      };
    }
    
    // Action card on end row - must win to win game
    if (ACTION_CARDS.includes(flippedCard.type as any)) {
      return {
        ...state,
        cards: newCards,
        revealedActionCard: flippedCard,
        lastFlippedCardId: cardId,
        validMoves: [],
      };
    }
    
    // Pathway card - normal win
    return {
      ...state,
      cards: newCards,
      winner: state.currentPlayer,
      lastFlippedCardId: cardId,
      validMoves: [],
      showingVictoryPath: true,
      victoryPathCards: pathCards,
      gameOver: false, // Will be set to true after animation
    };
  }
  
  // Action card not on end row
  if (ACTION_CARDS.includes(flippedCard.type as any)) {
    return {
      ...state,
      cards: newCards,
      revealedActionCard: flippedCard,
      lastFlippedCardId: cardId,
      validMoves: [],
    };
  }
  
  // Sheriff not on end row
  if (flippedCard.type === 'sheriff') {
    return {
      ...state,
      cards: newCards,
      revealedActionCard: flippedCard,
      lastFlippedCardId: null,
      validMoves: [],
    };
  }
  
  // Regular pathway card - continue
  const newValidMoves = getValidMoves(newCards, state.currentPlayer, cardId);
  
  return {
    ...state,
    cards: newCards,
    lastFlippedCardId: cardId,
    validMoves: newValidMoves,
  };
}

/**
 * Process an action claim (who won the action card challenge)
 */
export function processActionClaim(
  state: GameState, 
  winningPlayer: 1 | 2, 
  deckConfig: DeckConfig
): GameState {
  if (!state.revealedActionCard) {
    return state;
  }
  
  const isSheriff = state.revealedActionCard.type === 'sheriff';
  const endRow = state.currentPlayer === 1 ? 0 : 6;
  const isOnEndRow = state.revealedActionCard.position.row === endRow;
  
  if (isSheriff) {
    // Sheriff ends turn, switch to other player, reset board
    const nextPlayer = state.currentPlayer === 1 ? 2 : 1;
    const lossPathCards = state.cards.filter(c => c.isFlipped).map(c => c.id);
    
    return {
      ...state,
      revealedActionCard: null,
      validMoves: [],
      showingLossPath: true,
      lossPathCards,
      // The board reset will be handled separately
    };
  }
  
  // Action card challenge
  if (winningPlayer === state.currentPlayer) {
    // Current player won the action
    if (isOnEndRow) {
      // Won action on final row = WIN THE GAME
      const victoryPathCards = state.cards.filter(c => c.isFlipped).map(c => c.id);
      
      return {
        ...state,
        revealedActionCard: null,
        winner: state.currentPlayer,
        validMoves: [],
        showingVictoryPath: true,
        victoryPathCards,
      };
    }
    
    // Continue playing
    const newValidMoves = getValidMoves(state.cards, state.currentPlayer, state.lastFlippedCardId);
    return {
      ...state,
      revealedActionCard: null,
      validMoves: newValidMoves,
    };
  } else {
    // Other player won - reset board
    const lossPathCards = state.cards.filter(c => c.isFlipped).map(c => c.id);
    
    return {
      ...state,
      revealedActionCard: null,
      validMoves: [],
      showingLossPath: true,
      lossPathCards,
    };
  }
}

/**
 * Reset the board after a loss (sheriff or lost action)
 */
export function resetBoardAfterLoss(
  state: GameState, 
  nextPlayer: 1 | 2, 
  deckConfig: DeckConfig
): GameState {
  const newCards = generateBoardCards(deckConfig);
  const newValidMoves = getValidMoves(newCards, nextPlayer, null);
  
  return {
    ...state,
    cards: newCards,
    currentPlayer: nextPlayer,
    validMoves: newValidMoves,
    lastFlippedCardId: null,
    showingLossPath: false,
    lossPathCards: [],
    isResetting: false,
  };
}

/**
 * Finalize victory after animation
 */
export function finalizeVictory(state: GameState): GameState {
  return {
    ...state,
    gameOver: true,
    showingVictoryPath: false,
  };
}
