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
  const presets = [
    { pathway: 32, sheriff: 5, draw: 3, drink: 3, stickem: 3, lasso: 3, ride: 3 }, // classic
    { pathway: 30, sheriff: 6, draw: 3, drink: 8, stickem: 3, lasso: 3, ride: 3 }, // drinking
    { pathway: 30, sheriff: 7, draw: 3, drink: 3, stickem: 3, lasso: 3, ride: 3 }, // law
    { pathway: 30, sheriff: 4, draw: 8, drink: 0, stickem: 0, lasso: 0, ride: 0 }, // luck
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
  const nonPathwayCards: { type: CardType; weight: number }[] = [];
  if (config.sheriff > 0 && !excludeTypes.includes('sheriff')) nonPathwayCards.push({ type: 'sheriff' as CardType, weight: config.sheriff });
  if (config.draw > 0 && !excludeTypes.includes('draw')) nonPathwayCards.push({ type: 'draw' as CardType, weight: config.draw });
  if (config.drink > 0 && !excludeTypes.includes('drink')) nonPathwayCards.push({ type: 'drink' as CardType, weight: config.drink });
  if (config.stickem > 0 && !excludeTypes.includes('stickem')) nonPathwayCards.push({ type: 'stickem' as CardType, weight: config.stickem });
  if (config.lasso > 0 && !excludeTypes.includes('lasso')) nonPathwayCards.push({ type: 'lasso' as CardType, weight: config.lasso });
  if (config.ride > 0 && !excludeTypes.includes('ride')) nonPathwayCards.push({ type: 'ride' as CardType, weight: config.ride });
  
  const totalWeight = nonPathwayCards.reduce((sum, c) => sum + c.weight, 0);
  if (totalWeight === 0) return 'pathway';
  
  let random = Math.random() * totalWeight;
  for (const card of nonPathwayCards) {
    random -= card.weight;
    if (random <= 0) return card.type;
  }
  return nonPathwayCards[nonPathwayCards.length - 1].type;
}

function applySheriffRules(cards: Card[], config: DeckConfig, startingPlayer: 1 | 2 = 1): Card[] {
  const isCustom = isCustomDeck(config);
  const result = [...cards.map(c => ({ ...c }))];
  
  // Anti-Sheriff First Turn Rule:
  // For all modes except custom, the first card a player flips can NEVER be a sheriff.
  // We clean BOTH starting rows (0 and 6) at the start of every game generation.
  if (!isCustom) {
    const startingRows = [0, 6];
    startingRows.forEach(startingRow => {
      const startRowCards = result.filter(c => c.position.row === startingRow);
      startRowCards.forEach(card => {
        if (card.type === 'sheriff') {
          const cardIndex = result.findIndex(c => c.id === card.id);
          result[cardIndex] = {
            ...result[cardIndex],
            type: getRandomNonPathwayCard(config, ['sheriff']),
          };
        }
      });
    });
  }
  
  // Additional safety rules for preset decks
  if (!isCustom) {
    [1, 5].forEach(rowIndex => {
      const rowCards = result.filter(c => c.position.row === rowIndex);
      if (rowCards.length === 2 && rowCards[0].type === 'sheriff' && rowCards[1].type === 'sheriff') {
        const indexToReplace = Math.random() < 0.5 ? 0 : 1;
        const cardIndex = result.findIndex(c => c.id === rowCards[indexToReplace].id);
        result[cardIndex] = { ...result[cardIndex], type: getRandomNonPathwayCard(config, ['sheriff']) };
      }
    });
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
  
  if (isCustomDeck(config)) return cards;
  
  if (enforceTrailLimit) {
    const trailCardIndices = cards
      .map((card, index) => ({ card, index }))
      .filter(({ card }) => card.type === 'pathway')
      .map(({ index }) => index);
    
    if (trailCardIndices.length > 8) {
      const shuffledIndices = shuffleArray([...trailCardIndices]);
      const indicesToReplace = shuffledIndices.slice(8);
      for (const index of indicesToReplace) {
        cards[index] = { ...cards[index], type: getRandomNonPathwayCard(config) };
      }
    }
  }
  
  return applySheriffRules(cards, config, startingPlayer);
}

function getValidMoves(cards: Card[], currentPlayer: 1 | 2, lastFlippedCardId: string | null): string[] {
  const validMoves: string[] = [];
  if (!lastFlippedCardId) {
    const startRow = currentPlayer === 1 ? 6 : 0;
    cards.forEach(card => { if (card.position.row === startRow && !card.isFlipped) validMoves.push(card.id); });
    return validMoves;
  }
  
  const lastCard = cards.find(c => c.id === lastFlippedCardId);
  if (!lastCard) return [];
  const { row, col } = lastCard.position;
  const direction = currentPlayer === 1 ? -1 : 1;
  const nextRow = row + direction;
  if (nextRow < 0 || nextRow > 6) return [];
  
  const currentRowSize = BOARD_LAYOUT[row];
  const nextRowSize = BOARD_LAYOUT[nextRow];
  
  if (col > 0) {
    const leftCard = cards.find(c => c.position.row === row && c.position.col === col - 1);
    if (leftCard && !leftCard.isFlipped) validMoves.push(leftCard.id);
  }
  if (col + 1 < currentRowSize) {
    const rightCard = cards.find(c => c.position.row === row && c.position.col === col + 1);
    if (rightCard && !rightCard.isFlipped) validMoves.push(rightCard.id);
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
  
  [...new Set(forwardCols)].forEach(c => {
    const nextCard = cards.find(card => card.position.row === nextRow && card.position.col === c);
    if (nextCard && !nextCard.isFlipped) validMoves.push(nextCard.id);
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

  useEffect(() => {
    if (pendingVictory) {
      const timer = setTimeout(() => {
        setGameState(prev => ({ ...prev, gameOver: true, showingVictoryPath: false }));
        setPendingVictory(null);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [pendingVictory]);

  useEffect(() => {
    if (!pendingLoss) return;
    const { nextPlayer, discardSheriff } = pendingLoss;
    const revealTimer = setTimeout(() => { setGameState(prev => ({ ...prev, cards: prev.cards.map(card => ({ ...card, isFlipped: true })) })); }, 100);
    // Keep faces visible while the board flies off; new cards replace the deck before play resumes
    const step1Timer = setTimeout(() => { setGameState(prev => ({ ...prev, showingLossPath: false, lossPathCards: [], isResetting: true })); }, 1500);
    // Allow time for board fly-out (staggered deal-out) before swapping to new cards
    const step2Timer = setTimeout(() => {
      if (discardSheriff) setDiscardedCardTypes(prev => [...prev, 'sheriff']);
      const modifiedConfig = { ...deckConfig };
      const totalDiscards = discardedCardTypes.length + (discardSheriff ? 1 : 0);
      modifiedConfig.sheriff = Math.max(0, deckConfig.sheriff - totalDiscards);
      const newCards = generateBoardCards(modifiedConfig, true, nextPlayer);
      setGameState(prev => ({ ...prev, cards: newCards, currentPlayer: nextPlayer, validMoves: getValidMoves(newCards, nextPlayer, null), lastFlippedCardId: null, isResetting: false }));
      setPendingLoss(null);
    }, 2480);
    return () => { clearTimeout(revealTimer); clearTimeout(step1Timer); clearTimeout(step2Timer); };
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
      const endRow = prev.currentPlayer === 1 ? 0 : 6;
      if (flippedCard.position.row === endRow) {
        const pathCards = newCards.filter(c => c.isFlipped).map(c => c.id);
        if (flippedCard.type === 'sheriff' || ACTION_CARDS.includes(flippedCard.type as any)) {
          return { ...prev, cards: newCards, revealedActionCard: flippedCard, lastFlippedCardId: cardId, validMoves: [] };
        }
        setPendingVictory({ winner: prev.currentPlayer, pathCards });
        return { ...prev, cards: newCards, winner: prev.currentPlayer, lastFlippedCardId: cardId, validMoves: [], showingVictoryPath: true, victoryPathCards: pathCards };
      }
      if (ACTION_CARDS.includes(flippedCard.type as any)) return { ...prev, cards: newCards, revealedActionCard: flippedCard, lastFlippedCardId: cardId, validMoves: [] };
      if (flippedCard.type === 'sheriff') return { ...prev, cards: newCards, revealedActionCard: flippedCard, lastFlippedCardId: null, validMoves: [] };
      return { ...prev, cards: newCards, lastFlippedCardId: cardId, validMoves: getValidMoves(newCards, prev.currentPlayer, cardId) };
    });
  }, []);

  const claimAction = useCallback((player: 1 | 2) => {
    setGameState(prev => {
      if (!prev.revealedActionCard) return prev;
      const isSheriff = prev.revealedActionCard.type === 'sheriff';
      if (isSheriff) {
        const nextPlayer = prev.currentPlayer === 1 ? 2 : 1;
        const lossPathCards = prev.cards.filter(c => c.isFlipped).map(c => c.id);
        setPendingLoss({ nextPlayer, pathCards: lossPathCards, discardSheriff: gameMode === 'law' });
        return { ...prev, revealedActionCard: null, validMoves: [], showingLossPath: true, lossPathCards };
      }
      const endRow = prev.currentPlayer === 1 ? 0 : 6;
      const isOnEndRow = prev.revealedActionCard.position.row === endRow;
      if (player === prev.currentPlayer) {
        if (isOnEndRow) {
          const victoryPathCards = prev.cards.filter(c => c.isFlipped).map(c => c.id);
          setPendingVictory({ winner: prev.currentPlayer, pathCards: victoryPathCards });
          return { ...prev, revealedActionCard: null, winner: prev.currentPlayer, validMoves: [], showingVictoryPath: true, victoryPathCards };
        }
        return { ...prev, revealedActionCard: null, validMoves: getValidMoves(prev.cards, prev.currentPlayer, prev.lastFlippedCardId) };
      } else {
        const lossPathCards = prev.cards.filter(c => c.isFlipped).map(c => c.id);
        setPendingLoss({ nextPlayer: player, pathCards: lossPathCards });
        return { ...prev, revealedActionCard: null, validMoves: [], showingLossPath: true, lossPathCards };
      }
    });
  }, [gameMode]);

  const resetGame = useCallback((startingPlayer: 1 | 2 = 1, newConfig?: DeckConfig) => {
    setGameState(createInitialState(newConfig || deckConfig, startingPlayer));
    setDiscardedCardTypes([]);
  }, [deckConfig]);

  return { gameState, flipCard, claimAction, resetGame, remainingSheriffs: deckConfig.sheriff - discardedCardTypes.filter(t => t === 'sheriff').length };
}
