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
  const direction = currentPlayer === 1 ? -1 : 1; // P1 goes up (toward row 0), P2 goes down (toward row 6)
  const nextRow = row + direction;
  
  // Check if reached the other end
  if (nextRow < 0 || nextRow > 6) {
    return []; // Game over, player won
  }
  
  const currentRowSize = BOARD_LAYOUT[row];
  const nextRowSize = BOARD_LAYOUT[nextRow];
  
  // Add sideways moves in current row (left and right of current position)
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
  
  // Add forward moves (next row in player's direction)
  // Calculate which columns in the next row are adjacent based on diamond layout
  const forwardCols: number[] = [];
  
  if (nextRowSize < currentRowSize) {
    // Going towards narrower row
    // Position col in current row maps to col and col-1 in narrower row
    if (col >= 0 && col < nextRowSize) forwardCols.push(col);
    if (col > 0 && col - 1 >= 0 && col - 1 < nextRowSize) forwardCols.push(col - 1);
  } else if (nextRowSize > currentRowSize) {
    // Going towards wider row
    // Position col in current row maps to col and col+1 in wider row
    if (col >= 0 && col < nextRowSize) forwardCols.push(col);
    if (col + 1 < nextRowSize) forwardCols.push(col + 1);
  } else {
    // Same size row
    if (col >= 0 && col < nextRowSize) forwardCols.push(col);
  }
  
  // Get unique forward columns and add their cards
  const uniqueForwardCols = [...new Set(forwardCols)];
  uniqueForwardCols.forEach(c => {
    const nextCard = cards.find(card => card.position.row === nextRow && card.position.col === c);
    if (nextCard && !nextCard.isFlipped) {
      validMoves.push(nextCard.id);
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
      
      // Reset all cards to face down (like new cards were placed)
      const resetCards = prev.cards.map(card => ({
        ...card,
        isFlipped: false,
      }));
      
      if (isSheriff) {
        // Sheriff ends turn, switch to other player, reset cards
        const nextPlayer = prev.currentPlayer === 1 ? 2 : 1;
        const newValidMoves = getValidMoves(resetCards, nextPlayer, null);
        
        return {
          ...prev,
          cards: resetCards,
          currentPlayer: nextPlayer,
          revealedActionCard: null,
          validMoves: newValidMoves,
          lastFlippedCardId: null,
        };
      }
      
      // Action card - check if current player won or lost
      if (player === prev.currentPlayer) {
        // Current player won the action - continue their path (don't reset cards)
        const newValidMoves = getValidMoves(prev.cards, prev.currentPlayer, prev.lastFlippedCardId);
        return {
          ...prev,
          revealedActionCard: null,
          validMoves: newValidMoves,
        };
      } else {
        // Current player lost - other player takes over, reset cards
        const newValidMoves = getValidMoves(resetCards, player, null);
        return {
          ...prev,
          cards: resetCards,
          currentPlayer: player,
          revealedActionCard: null,
          validMoves: newValidMoves,
          lastFlippedCardId: null,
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
