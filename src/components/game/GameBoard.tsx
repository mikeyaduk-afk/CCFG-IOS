import { Card, BOARD_LAYOUT } from '@/types/game';
import { GameCard } from './GameCard';
import { cn } from '@/lib/utils';

interface GameBoardProps {
  cards: Card[];
  validMoves: string[];
  currentPlayer: 1 | 2;
  victoryPathCards: string[];
  lossPathCards: string[];
  showingPath: boolean;
  isDealing?: boolean;
  onCardClick: (cardId: string) => void;
}

export function GameBoard({ cards, validMoves, currentPlayer, victoryPathCards, lossPathCards, showingPath, isDealing = false, onCardClick }: GameBoardProps) {
  const cardsByRow: Card[][] = [];
  let cardIndex = 0;
  
  BOARD_LAYOUT.forEach((cardsInRow, rowIndex) => {
    cardsByRow[rowIndex] = [];
    for (let i = 0; i < cardsInRow; i++) {
      if (cards[cardIndex]) {
        cardsByRow[rowIndex].push(cards[cardIndex]);
      }
      cardIndex++;
    }
  });

  // Find the current row (row of the last flipped card)
  const flippedCards = cards.filter(c => c.isFlipped);
  const lastFlippedCard = flippedCards.length > 0 
    ? flippedCards.reduce((latest, card) => card.position.row > latest.position.row ? card : latest, flippedCards[0])
    : null;
  
  // For player 1 (going up), get the minimum row they've reached
  // For player 2 (going down), get the maximum row they've reached
  let currentActiveRow: number | null = null;
  if (flippedCards.length > 0) {
    if (currentPlayer === 1) {
      currentActiveRow = Math.min(...flippedCards.map(c => c.position.row));
    } else {
      currentActiveRow = Math.max(...flippedCards.map(c => c.position.row));
    }
  }

  // Determine which cards should be dimmed (50% opacity)
  const getDimmedState = (card: Card): boolean => {
    // Never dim flipped cards (they are part of the path)
    if (card.isFlipped) {
      return false;
    }
    
    // If showing victory/loss path, use that logic
    if (showingPath) {
      return !victoryPathCards.includes(card.id) && !lossPathCards.includes(card.id);
    }
    
    // If no cards flipped yet, no dimming
    if (currentActiveRow === null) {
      return false;
    }
    
    // Cards behind the current progress (rows already passed)
    if (currentPlayer === 1) {
      // Player 1 goes from row 6 to row 0 (up)
      if (card.position.row > currentActiveRow) {
        return true; // Behind us
      }
    } else {
      // Player 2 goes from row 0 to row 6 (down)
      if (card.position.row < currentActiveRow) {
        return true; // Behind us
      }
    }
    
    // Cards that are not valid moves (unselectable cards ahead)
    if (!validMoves.includes(card.id)) {
      return true;
    }
    
    return false;
  };

  // Get gap class based on row size
  const getRowGapClass = (rowSize: number): string => {
    switch (rowSize) {
      case 2:
        return 'gap-8 sm:gap-12 md:gap-16';
      case 3:
        return 'gap-5 sm:gap-8 md:gap-10';
      case 4:
        return 'gap-4 sm:gap-6 md:gap-8';
      default:
        return 'gap-2 sm:gap-3 md:gap-4';
    }
  };

  // Check if card is part of current path (flipped and in progress)
  const isInCurrentPath = (card: Card): boolean => {
    return card.isFlipped && !showingPath;
  };

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center gap-2 py-4">
      {/* Ambient sunset glow effects */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[200px] bg-gradient-to-b from-[hsl(35,80%,30%,0.1)] to-transparent rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-[200px] bg-gradient-to-t from-[hsl(5,70%,20%,0.1)] to-transparent rounded-full blur-3xl pointer-events-none" />
      
      {/* Dust particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(8)].map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-dust/30 rounded-full"
            style={{
              top: `${20 + Math.random() * 60}%`,
              left: `${10 + Math.random() * 80}%`,
              animation: `float ${4 + Math.random() * 3}s ease-in-out infinite`,
              animationDelay: `${Math.random() * 3}s`,
            }}
          />
        ))}
      </div>
      
      {/* Player 2 Zone (Top) */}
      <div className="absolute top-0 left-0 right-0 h-1/4 player2-zone pointer-events-none" />
      
      {/* Diamond Board */}
      <div className="flex flex-col items-center gap-2 flex-1 justify-center relative">
        {/* Player 2 Label - Top Right, Upside Down */}
        <div 
          className={cn(
            "absolute -top-2 right-4 font-western text-xl tracking-wide transition-all duration-300 drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]",
            currentPlayer === 2 ? "text-player2 scale-110" : "text-muted-foreground opacity-50"
          )}
          style={{ transform: 'rotate(180deg)' }}
        >
          {currentPlayer === 2 && "🎯 "}Posse 2
        </div>

        {cardsByRow.map((rowCards, rowIndex) => (
          <div 
            key={rowIndex} 
            className={`flex items-center justify-center ${getRowGapClass(rowCards.length)}`}
          >
            {rowCards.map((card, cardIndexInRow) => {
              // Calculate dealing delay based on card position
              const totalCardIndex = cardsByRow.slice(0, rowIndex).reduce((sum, row) => sum + row.length, 0) + cardIndexInRow;
              const dealDelay = totalCardIndex * 60; // 60ms stagger between cards
              
              return (
                <GameCard
                  key={card.id}
                  card={card}
                  isValidMove={validMoves.includes(card.id)}
                  isVictoryPath={victoryPathCards.includes(card.id)}
                  isLossPath={lossPathCards.includes(card.id)}
                  isDimmed={getDimmedState(card)}
                  isDealing={isDealing}
                  dealDelay={dealDelay}
                  onClick={() => onCardClick(card.id)}
                />
              );
            })}
          </div>
        ))}

        {/* Player 1 Label - Bottom Left */}
        <div 
          className={cn(
            "absolute -bottom-2 left-4 font-western text-xl tracking-wide transition-all duration-300 drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]",
            currentPlayer === 1 ? "text-player1 scale-110" : "text-muted-foreground opacity-50"
          )}
        >
          {currentPlayer === 1 && "🎯 "}Posse 1
        </div>
      </div>
      
      {/* Player 1 Zone (Bottom) */}
      <div className="absolute bottom-0 left-0 right-0 h-1/4 player1-zone pointer-events-none" />
    </div>
  );
}
