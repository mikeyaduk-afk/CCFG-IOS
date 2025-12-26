import { useState, useCallback, useMemo } from 'react';
import { 
  Card, 
  CardType, 
  DeckConfig, 
  GameState, 
  BOARD_LAYOUT, 
  TOTAL_CARDS,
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

function generateBoardCards(config: DeckConfig): Card[] {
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

function getValidMoves(cards: Card[], currentPlayer: 1 | 2, lastFlippedCardId: string | null): string[] {
  const validMoves: string[] = [];
  
  // If no card flipped yet, player must start from their end
  if (!lastFlippedCardId) {
    // Player 1 starts from bottom (row 6), Player 2 starts from top (row 0)
    const startRow = currentPlayer === 1 ? 6 : 0;
    cards.forEach(card => {
      if (card.position.row === startRow && !card.isFlipped) {
        validMoves.push(card.id);
      }
    });
    return validMoves;
  }
  
  // Find last flipped card
  const lastCard = cards.find(c => c.id === lastFlippedCardId);
  if (!lastCard) return [];
  
  const { row, col } = lastCard.position;
  const direction = currentPlayer === 1 ? -1 : 1; // P1 goes up, P2 goes down
  const nextRow = row + direction;
  
  // Check if reached the other end
  if (nextRow < 0 || nextRow > 6) {
    return []; // Game over, player won
  }
  
  const currentRowSize = BOARD_LAYOUT[row];
  const nextRowSize = BOARD_LAYOUT[nextRow];
  
  // Calculate valid columns in next row based on diamond layout
  // Going towards narrower row: col and col-1 are valid if they exist
  // Going towards wider row: col and col+1 are valid
  
  const possibleCols: number[] = [];
  
  if (nextRowSize < currentRowSize) {
    // Going towards narrower row (towards middle from ends)
    // Both current col positions map to narrower options
    if (col >= 0 && col < nextRowSize) possibleCols.push(col);
    if (col > 0 && col - 1 < nextRowSize) possibleCols.push(col - 1);
  } else if (nextRowSize > currentRowSize) {
    // Going towards wider row (towards ends from middle)
    if (col >= 0 && col < nextRowSize) possibleCols.push(col);
    if (col + 1 < nextRowSize) possibleCols.push(col + 1);
  } else {
    // Same size row (middle section)
    if (col >= 0 && col < nextRowSize) possibleCols.push(col);
    if (col > 0) possibleCols.push(col - 1);
    if (col + 1 < nextRowSize) possibleCols.push(col + 1);
  }
  
  // Also allow sideways movement in same row
  if (col > 0) {
    const leftCard = cards.find(c => c.position.row === row && c.position.col === col - 1);
    if (leftCard && !leftCard.isFlipped) possibleCols.push(-1); // marker for left
  }
  if (col + 1 < currentRowSize) {
    const rightCard = cards.find(c => c.position.row === row && c.position.col === col + 1);
    if (rightCard && !rightCard.isFlipped) possibleCols.push(-2); // marker for right
  }
  
  // Get unique valid positions
  const uniqueCols = [...new Set(possibleCols)];
  
  uniqueCols.forEach(c => {
    if (c === -1) {
      // Left in same row
      const leftCard = cards.find(card => card.position.row === row && card.position.col === col - 1);
      if (leftCard && !leftCard.isFlipped) validMoves.push(leftCard.id);
    } else if (c === -2) {
      // Right in same row
      const rightCard = cards.find(card => card.position.row === row && card.position.col === col + 1);
      if (rightCard && !rightCard.isFlipped) validMoves.push(rightCard.id);
    } else {
      // Next row
      const nextCard = cards.find(card => card.position.row === nextRow && card.position.col === c);
      if (nextCard && !nextCard.isFlipped) validMoves.push(nextCard.id);
    }
  });
  
  return [...new Set(validMoves)];
}

export function useGameState(deckConfig: DeckConfig) {
  const [gameState, setGameState] = useState<GameState>(() => {
    const cards = generateBoardCards(deckConfig);
    return {
      cards,
      currentPlayer: 1,
      validMoves: getValidMoves(cards, 1, null),
      selectedCard: null,
      revealedActionCard: null,
      gameOver: false,
      winner: null,
      lastFlippedCardId: null,
    };
  });

  const flipCard = useCallback((cardId: string) => {
    setGameState(prev => {
      if (prev.gameOver || prev.revealedActionCard) return prev;
      if (!prev.validMoves.includes(cardId)) return prev;
      
      const cardIndex = prev.cards.findIndex(c => c.id === cardId);
      if (cardIndex === -1 || prev.cards[cardIndex].isFlipped) return prev;
      
      const newCards = [...prev.cards];
      newCards[cardIndex] = { ...newCards[cardIndex], isFlipped: true };
      
      const flippedCard = newCards[cardIndex];
      
      // Check for win condition
      const endRow = prev.currentPlayer === 1 ? 0 : 6;
      if (flippedCard.position.row === endRow) {
        return {
          ...prev,
          cards: newCards,
          gameOver: true,
          winner: prev.currentPlayer,
          lastFlippedCardId: cardId,
          validMoves: [],
        };
      }
      
      // Handle different card types
      if (ACTION_CARDS.includes(flippedCard.type as any)) {
        // Show fullscreen action card
        return {
          ...prev,
          cards: newCards,
          revealedActionCard: flippedCard,
          lastFlippedCardId: cardId,
          validMoves: [],
        };
      }
      
      if (flippedCard.type === 'sheriff') {
        // Show sheriff card then switch turns
        return {
          ...prev,
          cards: newCards,
          revealedActionCard: flippedCard,
          lastFlippedCardId: null, // Reset for next player
          validMoves: [],
        };
      }
      
      // Pathway card - continue turn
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
      
      if (isSheriff) {
        // Sheriff ends turn, switch to other player
        const nextPlayer = prev.currentPlayer === 1 ? 2 : 1;
        const newValidMoves = getValidMoves(prev.cards, nextPlayer, null);
        
        return {
          ...prev,
          currentPlayer: nextPlayer,
          revealedActionCard: null,
          validMoves: newValidMoves,
          lastFlippedCardId: null,
        };
      }
      
      // Action card - winner continues or loser takes over
      if (player === prev.currentPlayer) {
        // Current player won, continue their turn
        const newValidMoves = getValidMoves(prev.cards, prev.currentPlayer, prev.lastFlippedCardId);
        return {
          ...prev,
          revealedActionCard: null,
          validMoves: newValidMoves,
        };
      } else {
        // Other player won, they take over
        const newValidMoves = getValidMoves(prev.cards, player, prev.lastFlippedCardId);
        return {
          ...prev,
          currentPlayer: player,
          revealedActionCard: null,
          validMoves: newValidMoves,
        };
      }
    });
  }, []);

  const resetGame = useCallback(() => {
    const cards = generateBoardCards(deckConfig);
    setGameState({
      cards,
      currentPlayer: 1,
      validMoves: getValidMoves(cards, 1, null),
      selectedCard: null,
      revealedActionCard: null,
      gameOver: false,
      winner: null,
      lastFlippedCardId: null,
    });
  }, [deckConfig]);

  return {
    gameState,
    flipCard,
    claimAction,
    resetGame,
  };
}
