import { memo, useMemo, useCallback } from 'react';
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
  myTeam?: 1 | 2 | null;
  onCardClick: (cardId: string) => void;
}

// Memoized dust particles to prevent regeneration
const DustParticles = memo(function DustParticles() {
  const particles = useMemo(() => 
    Array.from({ length: 8 }, (_, i) => ({
      id: i,
      top: `${20 + Math.random() * 60}%`,
      left: `${10 + Math.random() * 80}%`,
      duration: `${4 + Math.random() * 3}s`,
      delay: `${Math.random() * 3}s`,
    })), []
  );

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {particles.map((p) => (
        <div
          key={p.id}
          className="absolute w-1 h-1 bg-dust/30 rounded-full will-change-transform"
          style={{
            top: p.top,
            left: p.left,
            animation: `float ${p.duration} ease-in-out infinite`,
            animationDelay: p.delay,
          }}
        />
      ))}
    </div>
  );
});

// Get gap class based on row size - memoized with tablet/desktop optimization
const getRowGapClass = (rowSize: number): string => {
  switch (rowSize) {
    case 2:
      return 'gap-8 sm:gap-16 md:gap-24 lg:gap-12 xl:gap-14';
    case 3:
      return 'gap-5 sm:gap-12 md:gap-16 lg:gap-8 xl:gap-10';
    case 4:
      return 'gap-4 sm:gap-8 md:gap-12 lg:gap-6 xl:gap-8';
    default:
      return 'gap-2 sm:gap-6 md:gap-8 lg:gap-3 xl:gap-4';
  }
};

export const GameBoard = memo(function GameBoard({ 
  cards, 
  validMoves, 
  currentPlayer, 
  victoryPathCards, 
  lossPathCards, 
  showingPath, 
  isDealing = false,
  myTeam,
  onCardClick 
}: GameBoardProps) {
  // Determine if board should be rotated (for Posse 2 in multiplayer)
  const shouldRotate = myTeam === 2;

  // Memoize valid moves set for O(1) lookup
  const validMovesSet = useMemo(() => new Set(validMoves), [validMoves]);
  const victoryPathSet = useMemo(() => new Set(victoryPathCards), [victoryPathCards]);
  const lossPathSet = useMemo(() => new Set(lossPathCards), [lossPathCards]);

  // Memoize cards by row calculation
  const cardsByRow = useMemo(() => {
    const result: Card[][] = [];
    let cardIndex = 0;
    
    BOARD_LAYOUT.forEach((cardsInRow, rowIndex) => {
      result[rowIndex] = [];
      for (let i = 0; i < cardsInRow; i++) {
        if (cards[cardIndex]) {
          result[rowIndex].push(cards[cardIndex]);
        }
        cardIndex++;
      }
    });
    
    return result;
  }, [cards]);

  // Memoize current active row calculation
  const currentActiveRow = useMemo(() => {
    const flippedCards = cards.filter(c => c.isFlipped);
    if (flippedCards.length === 0) return null;
    
    if (currentPlayer === 1) {
      return Math.min(...flippedCards.map(c => c.position.row));
    } else {
      return Math.max(...flippedCards.map(c => c.position.row));
    }
  }, [cards, currentPlayer]);

  // Memoize dimmed state calculator
  const getDimmedState = useCallback((card: Card): boolean => {
    if (card.isFlipped) return false;
    
    if (showingPath) {
      return !victoryPathSet.has(card.id) && !lossPathSet.has(card.id);
    }
    
    if (currentActiveRow === null) return false;
    
    if (currentPlayer === 1) {
      if (card.position.row > currentActiveRow) return true;
    } else {
      if (card.position.row < currentActiveRow) return true;
    }
    
    if (!validMovesSet.has(card.id)) return true;
    
    return false;
  }, [showingPath, victoryPathSet, lossPathSet, currentActiveRow, currentPlayer, validMovesSet]);

  // Memoize card click handler
  const handleCardClick = useCallback((cardId: string) => {
    onCardClick(cardId);
  }, [onCardClick]);

  return (
    <div className={cn(
      "relative w-full h-full flex flex-col items-center justify-center gap-2 py-4 lg:py-2 contain-layout",
      shouldRotate && "rotate-180"
    )}>
      {/* Ambient sunset glow effects */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[200px] bg-gradient-to-b from-[hsl(35,80%,30%,0.1)] to-transparent rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-[200px] bg-gradient-to-t from-[hsl(5,70%,20%,0.1)] to-transparent rounded-full blur-3xl pointer-events-none" />
      
      {/* Dust particles - memoized */}
      <DustParticles />
      
      {/* Player 2 Zone (Top) */}
      <div className="absolute top-0 left-0 right-0 h-1/4 player2-zone pointer-events-none" />
      
      {/* Diamond Board with side labels for singleplayer */}
      <div className="flex items-center justify-center gap-2 lg:gap-1 flex-1 relative">
        {/* Singleplayer: Side labels */}
        {!myTeam && (
          <div 
            className={cn(
              "absolute left-2 md:left-4 top-1/2 -translate-y-1/2 font-western text-xl md:text-2xl tracking-wide transition-all duration-300 drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)] rotate-180 writing-mode-vertical",
              currentPlayer === 2 ? "text-player2 scale-110" : "text-muted-foreground opacity-50"
            )}
            style={{ writingMode: 'vertical-rl' }}
          >
            {currentPlayer === 2 && "🎯 "}Posse 2
          </div>
        )}

        {/* Card grid */}
        <div className="flex flex-col items-center gap-2 lg:gap-1">
          {/* Multiplayer: Top label for Posse 2 */}
          {myTeam && (
            <div 
              className={cn(
                "absolute -top-2 left-1/2 -translate-x-1/2 font-western text-xl tracking-wide transition-all duration-300 drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]",
                currentPlayer === 2 ? "text-player2 scale-110" : "text-muted-foreground opacity-50",
                shouldRotate && "rotate-180"
              )}
            >
              {currentPlayer === 2 && "🎯 "}Posse 2
            </div>
          )}

          {cardsByRow.map((rowCards, rowIndex) => (
            <div 
              key={rowIndex} 
              className={`flex items-center justify-center ${getRowGapClass(rowCards.length)}`}
            >
              {rowCards.map((card, cardIndexInRow) => {
                const totalCardIndex = cardsByRow.slice(0, rowIndex).reduce((sum, row) => sum + row.length, 0) + cardIndexInRow;
                const dealDelay = totalCardIndex * 60;
                
                return (
                  <GameCard
                    key={card.id}
                    card={card}
                    isValidMove={validMovesSet.has(card.id)}
                    isVictoryPath={victoryPathSet.has(card.id)}
                    isLossPath={lossPathSet.has(card.id)}
                    isDimmed={getDimmedState(card)}
                    isDealing={isDealing}
                    dealDelay={dealDelay}
                    onClick={() => handleCardClick(card.id)}
                  />
                );
              })}
            </div>
          ))}

          {/* Multiplayer: Bottom label for Posse 1 */}
          {myTeam && (
            <div 
              className={cn(
                "absolute -bottom-2 left-1/2 -translate-x-1/2 font-western text-xl tracking-wide transition-all duration-300 drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]",
                currentPlayer === 1 ? "text-player1 scale-110" : "text-muted-foreground opacity-50",
                shouldRotate && "rotate-180"
              )}
            >
              {currentPlayer === 1 && "🎯 "}Posse 1
            </div>
          )}
        </div>

        {/* Singleplayer: Side labels */}
        {!myTeam && (
          <div 
            className={cn(
              "absolute right-2 md:right-4 top-1/2 -translate-y-1/2 font-western text-xl md:text-2xl tracking-wide transition-all duration-300 drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]",
              currentPlayer === 1 ? "text-player1 scale-110" : "text-muted-foreground opacity-50"
            )}
            style={{ writingMode: 'vertical-rl' }}
          >
            {currentPlayer === 1 && "🎯 "}Posse 1
          </div>
        )}
      </div>
      
      {/* Player 1 Zone (Bottom) */}
      <div className="absolute bottom-0 left-0 right-0 h-1/4 player1-zone pointer-events-none" />
    </div>
  );
});