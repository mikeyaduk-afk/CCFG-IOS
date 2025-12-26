import { useState, useCallback } from 'react';
import { 
  Card, 
  CardType, 
  DeckConfig, 
  GameState, 
  BOARD_LAYOUT, 
  ACTION_CARDS,
  POINTS_TO_WIN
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

function createInitialState(deckConfig: DeckConfig, existingScores?: { player1: number; player2: number }): GameState {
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
    scores: existingScores || { player1: 0, player2: 0 },
    roundWinner: null,
  };
}

export function useGameState(deckConfig: DeckConfig) {
  const [gameState, setGameState] = useState<GameState>(() => createInitialState(deckConfig));

  const flipCard = useCallback((cardId: string) => {
    setGameState(prev => {
      if (prev.gameOver || prev.revealedActionCard || prev.roundWinner) return prev;
      if (!prev.validMoves.includes(cardId)) return prev;
      
      const cardIndex = prev.cards.findIndex(c => c.id === cardId);
      if (cardIndex === -1 || prev.cards[cardIndex].isFlipped) return prev;
      
      const newCards = [...prev.cards];
      newCards[cardIndex] = { ...newCards[cardIndex], isFlipped: true };
      
      const flippedCard = newCards[cardIndex];
      
      // Check for round win (reached the other end)
      const endRow = prev.currentPlayer === 1 ? 0 : 6;
      if (flippedCard.position.row === endRow) {
        const newScores = {
          player1: prev.scores.player1 + (prev.currentPlayer === 1 ? 1 : 0),
          player2: prev.scores.player2 + (prev.currentPlayer === 2 ? 1 : 0),
        };
        
        // Check if game is won (3 points)
        const isGameOver = newScores.player1 >= POINTS_TO_WIN || newScores.player2 >= POINTS_TO_WIN;
        
        return {
          ...prev,
          cards: newCards,
          scores: newScores,
          roundWinner: prev.currentPlayer,
          gameOver: isGameOver,
          winner: isGameOver ? prev.currentPlayer : null,
          lastFlippedCardId: cardId,
          validMoves: [],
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
      
      if (player === prev.currentPlayer) {
        const newValidMoves = getValidMoves(prev.cards, prev.currentPlayer, prev.lastFlippedCardId);
        return {
          ...prev,
          revealedActionCard: null,
          validMoves: newValidMoves,
        };
      } else {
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

  const continueAfterRound = useCallback(() => {
    setGameState(prev => {
      if (!prev.roundWinner || prev.gameOver) return prev;
      
      // Start new round, keep scores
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
        scores: prev.scores,
        roundWinner: null,
      };
    });
  }, [deckConfig]);

  const resetGame = useCallback(() => {
    setGameState(createInitialState(deckConfig));
  }, [deckConfig]);

  return {
    gameState,
    flipCard,
    claimAction,
    continueAfterRound,
    resetGame,
  };
}
