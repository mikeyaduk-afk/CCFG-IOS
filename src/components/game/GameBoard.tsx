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
  isBoardClearing?: boolean;
  isInitialDeal?: boolean;
  rotateForTeam2?: boolean;
  hideTeamLabels?: boolean;
  myTeam?: 1 | 2 | null;
  isDeputy?: boolean;
  zoomLevel?: number;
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

export const GameBoard = memo(function GameBoard({ 
  cards, 
  validMoves, 
  currentPlayer, 
  victoryPathCards, 
  lossPathCards, 
  showingPath, 
  isDealing = false,
  isBoardClearing = false,
  isInitialDeal = false,
  rotateForTeam2 = false,
  hideTeamLabels = false,
  myTeam = null,
  isDeputy = false,
  zoomLevel = 1,
  onCardClick 
}: GameBoardProps) {
  // Use provided zoom level
  const boardScale = zoomLevel;
  
  // Determine if we should flip the perspective for team 2 (deputies always see standard view)
  const flipPerspective = !isDeputy && myTeam === 2;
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

  // Determine which team label goes where based on perspective
  const topTeam = flipPerspective ? 1 : 2;
  const bottomTeam = flipPerspective ? 2 : 1;
  
  return (
    <div className={`relative w-full h-full flex flex-col items-center justify-center contain-layout ${rotateForTeam2 ? 'rotate-180' : ''}`} style={{ overflow: 'visible', overscrollBehavior: 'none', touchAction: 'none', height: '100%', position: 'relative', backgroundColor: 'hsl(25, 40%, 8%)', paddingBottom: 0, marginBottom: 0 }}>
      {/* Base dark background - matches game theme */}
      <div className="fixed inset-0 bg-gradient-to-b from-[hsl(25,50%,5%)] via-[hsl(25,40%,8%)] to-[hsl(15,60%,8%)] pointer-events-none" style={{ top: 0, bottom: 0, left: 0, right: 0, zIndex: -1 }} />
      
      {/* Background gradients - fill entire screen edge to edge, extend blue gradient to cover top notification area */}
      <div className={`fixed ${flipPerspective ? 'bg-gradient-to-t from-blue-500/20' : 'bg-gradient-to-b from-blue-500/20'} to-transparent pointer-events-none`} style={{ top: '-400vh', left: 0, right: 0, bottom: '50vh', height: '450vh', zIndex: 0 }} />
      <div className={`fixed ${flipPerspective ? 'bg-gradient-to-b from-red-500/20' : 'bg-gradient-to-t from-red-500/20'} to-transparent pointer-events-none`} style={{ top: '50vh', left: 0, right: 0, bottom: 0, height: '50vh', zIndex: 0 }} />
      
      {/* Ambient glow effects - top shows opponent team color, bottom shows my team color */}
      {/* When rotated for team 2, flip gradient directions so they appear correct after 180deg rotation */}
      <div className={`absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[200px] ${flipPerspective ? 'bg-gradient-to-t from-blue-500/20' : 'bg-gradient-to-b from-blue-500/20'} to-transparent rounded-full blur-3xl pointer-events-none`} />
      <div className={`absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-[200px] ${flipPerspective ? 'bg-gradient-to-b from-red-500/20' : 'bg-gradient-to-t from-red-500/20'} to-transparent rounded-full blur-3xl pointer-events-none`} />
      
      {/* Dust particles - memoized */}
      <DustParticles />
      
      {/* Top Zone - swap based on perspective - fill entire top half - extend to cover top notification area */}
      <div className={`fixed top-0 left-0 right-0 bottom-1/2 ${flipPerspective ? 'player1-zone' : 'player2-zone'} pointer-events-none`} style={{ top: '-400vh', bottom: '50vh', height: '450vh', zIndex: 0 }} />
      
      {/* Scalable Board Container - ensure it fits and scales properly, extends to bottom */}
      <div 
        className="flex flex-col items-center justify-center flex-1 relative w-full"
        style={{
          // Avoid transform:scale() which can make images look blurry on mobile.
          // We scale via CSS variable consumed by cards instead.
          ['--board-scale' as any]: boardScale,
          height: '100%',
          width: '100%',
          overflow: 'visible',
          padding: '0.5rem',
          paddingBottom: '0.5rem',
          boxSizing: 'border-box',
          zIndex: 1,
          minHeight: 0,
          marginBottom: 0,
        }}
      >
        {/* Top Right Team Label - Blue Posse (for opponent) */}
        {!hideTeamLabels && (
          <div 
            className={cn(
              "fixed right-[5%] font-western text-lg sm:text-xl md:text-4xl tracking-wide transition-all duration-300 drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)] whitespace-nowrap",
              currentPlayer === topTeam ? (topTeam === 1 ? "text-player1" : "text-player2") + " scale-110" : "text-muted-foreground opacity-50"
            )}
            style={{ transform: 'rotate(180deg)', top: '4.5rem', zIndex: 25 }}
          >
            {topTeam === 1 ? 'Red Posse' : 'Blue Posse'}
          </div>
        )}

        {/* Top Left YOUR TURN - Blue Posse */}
        {!hideTeamLabels && (
          <div 
            className={cn(
              "fixed left-[5%] font-western text-lg sm:text-xl md:text-4xl tracking-wide transition-all duration-300 drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)] whitespace-nowrap",
              currentPlayer === topTeam ? (topTeam === 1 ? "text-player1" : "text-player2") + " scale-110" : "text-muted-foreground opacity-50"
            )}
            style={{ transform: 'rotate(180deg)', top: '4.5rem', zIndex: 25 }}
          >
            YOUR TURN
          </div>
        )}

        {/* Diamond Board - scales to fit available space */}
        <div className="flex flex-col items-center justify-center gap-1 sm:gap-1.5" style={{ width: '100%', overflow: 'visible', flexShrink: 0 }}>
          {cardsByRow.map((rowCards, rowIndex) => (
            <div 
              key={rowIndex} 
              className="flex items-center justify-center gap-1.5 sm:gap-2"
              style={{ flexShrink: 0 }}
            >
              {rowCards.map((card, cardIndexInRow) => {
                const totalCardIndex = cardsByRow.slice(0, rowIndex).reduce((sum, row) => sum + row.length, 0) + cardIndexInRow;
                /* Stagger must fit in reset window with deal-out duration (~620ms + last delay ≤ ~980ms) */
                const dealDelay = isBoardClearing
                  ? totalCardIndex * 24
                  : isDealing
                    ? totalCardIndex * 60
                    : 0;

                return (
                  <GameCard
                    key={card.id}
                    card={card}
                    isValidMove={validMovesSet.has(card.id)}
                    isVictoryPath={victoryPathSet.has(card.id)}
                    isLossPath={lossPathSet.has(card.id)}
                    isDimmed={getDimmedState(card)}
                    isDealing={isDealing}
                    isBoardClearing={isBoardClearing}
                    isInitialDeal={isInitialDeal}
                    dealDelay={dealDelay}
                    shouldRotate={currentPlayer === 2}
                    currentPlayer={currentPlayer}
                    onClick={() => handleCardClick(card.id)}
                  />
                );
              })}
            </div>
          ))}
        </div>

        {/* Bottom Left Team Label - Red Posse (for current player) */}
        {!hideTeamLabels && (
          <div 
            className={cn(
              "fixed left-[5%] font-western text-lg sm:text-xl md:text-4xl tracking-wide transition-all duration-300 drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)] whitespace-nowrap",
              currentPlayer === bottomTeam ? (bottomTeam === 1 ? "text-player1" : "text-player2") + " scale-110" : "text-muted-foreground opacity-50",
              "bottom-[4.5rem] md:bottom-[7rem]"
            )}
            style={{ zIndex: 25 }}
          >
            {bottomTeam === 1 ? 'Red Posse' : 'Blue Posse'}
          </div>
        )}

        {/* Bottom Right YOUR TURN - Red Posse */}
        {!hideTeamLabels && (
          <div 
            className={cn(
              "fixed right-[5%] font-western text-lg sm:text-xl md:text-4xl tracking-wide transition-all duration-300 drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)] whitespace-nowrap",
              currentPlayer === bottomTeam ? (bottomTeam === 1 ? "text-player1" : "text-player2") + " scale-110" : "text-muted-foreground opacity-50",
              "bottom-[4.5rem] md:bottom-[7rem]"
            )}
            style={{ zIndex: 25 }}
          >
            YOUR TURN
          </div>
        )}
      </div>
      
      {/* Bottom Zone - swap based on perspective - fill entire bottom half - extends to bottom edge to touch menu bar */}
      <div className={`fixed bottom-0 left-0 right-0 top-1/2 ${flipPerspective ? 'player2-zone' : 'player1-zone'} pointer-events-none`} style={{ top: '50vh', bottom: 0, height: '50vh', zIndex: 0 }} />
    </div>
  );
});
