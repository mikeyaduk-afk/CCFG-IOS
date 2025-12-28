import { memo, useMemo, useCallback, useState, useEffect } from 'react';
import { Card, BOARD_LAYOUT } from '@/types/game';
import { GameCard } from './GameCard';
import { cn } from '@/lib/utils';
import { Slider } from '@/components/ui/slider';
import { ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';

interface GameBoardProps {
  cards: Card[];
  validMoves: string[];
  currentPlayer: 1 | 2;
  victoryPathCards: string[];
  lossPathCards: string[];
  showingPath: boolean;
  isDealing?: boolean;
  rotateForTeam2?: boolean;
  hideTeamLabels?: boolean;
  myTeam?: 1 | 2 | null;
  isDeputy?: boolean;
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

// Hook to calculate auto board scale based on viewport
function useAutoScale() {
  const [autoScale, setAutoScale] = useState(1);

  useEffect(() => {
    const calculateScale = () => {
      const vh = window.innerHeight;
      const vw = window.innerWidth;
      
      // Base card dimensions (the largest breakpoint)
      const baseCardHeight = 158;
      const baseCardWidth = 115;
      const baseGap = 16;
      
      // Diamond layout: 7 rows, max 4 cards wide
      const boardHeight = (baseCardHeight * 7) + (baseGap * 6) + 100;
      const boardWidth = (baseCardWidth * 4) + (baseGap * 3) + 40;
      
      // Available space (accounting for top bar ~50px and padding)
      const availableHeight = vh - 80;
      const availableWidth = vw - 32;
      
      // Calculate scale to fit
      const scaleH = availableHeight / boardHeight;
      const scaleW = availableWidth / boardWidth;
      
      const newScale = Math.min(scaleH, scaleW, 1.2);
      setAutoScale(Math.max(0.4, newScale));
    };

    calculateScale();
    window.addEventListener('resize', calculateScale);
    return () => window.removeEventListener('resize', calculateScale);
  }, []);

  return autoScale;
}

// Zoom control component
const ZoomControl = memo(function ZoomControl({ 
  value, 
  onChange, 
  autoScale,
  onReset 
}: { 
  value: number; 
  onChange: (value: number) => void;
  autoScale: number;
  onReset: () => void;
}) {
  const isAtAuto = Math.abs(value - autoScale) < 0.01;
  
  return (
    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-30 flex items-center gap-3 bg-card/90 backdrop-blur-sm px-4 py-2 rounded-full border border-border shadow-lg">
      <ZoomOut className="w-4 h-4 text-muted-foreground" />
      <Slider
        value={[value]}
        onValueChange={([v]) => onChange(v)}
        min={0.3}
        max={1.5}
        step={0.05}
        className="w-24 sm:w-32"
      />
      <ZoomIn className="w-4 h-4 text-muted-foreground" />
      <button
        onClick={onReset}
        className={cn(
          "ml-2 p-1.5 rounded-full transition-colors",
          isAtAuto 
            ? "text-muted-foreground/50 cursor-default" 
            : "text-gold hover:bg-gold/20"
        )}
        title="Reset to auto"
        disabled={isAtAuto}
      >
        <RotateCcw className="w-4 h-4" />
      </button>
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
  rotateForTeam2 = false,
  hideTeamLabels = false,
  myTeam = null,
  isDeputy = false,
  onCardClick 
}: GameBoardProps) {
  // Auto scaling based on viewport
  const autoScale = useAutoScale();
  
  // Manual zoom control - null means use auto
  const [manualZoom, setManualZoom] = useState<number | null>(null);
  
  // Use manual zoom if set, otherwise auto
  const boardScale = manualZoom ?? autoScale;
  
  // Reset to auto when auto scale changes significantly (e.g., rotation)
  const handleResetZoom = useCallback(() => {
    setManualZoom(null);
  }, []);
  
  const handleZoomChange = useCallback((value: number) => {
    setManualZoom(value);
  }, []);
  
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
    <div className={`relative w-full h-full flex flex-col items-center justify-center contain-layout ${rotateForTeam2 ? 'rotate-180' : ''}`}>
      {/* Ambient glow effects - top shows opponent team color, bottom shows my team color */}
      {/* When rotated for team 2, flip gradient directions so they appear correct after 180deg rotation */}
      <div className={`absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[200px] ${flipPerspective ? 'bg-gradient-to-t from-blue-500/20' : 'bg-gradient-to-b from-blue-500/20'} to-transparent rounded-full blur-3xl pointer-events-none`} />
      <div className={`absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-[200px] ${flipPerspective ? 'bg-gradient-to-b from-red-500/20' : 'bg-gradient-to-t from-red-500/20'} to-transparent rounded-full blur-3xl pointer-events-none`} />
      
      {/* Dust particles - memoized */}
      <DustParticles />
      
      {/* Top Zone - swap based on perspective */}
      <div className={`absolute top-0 left-0 right-0 h-1/4 ${flipPerspective ? 'player1-zone' : 'player2-zone'} pointer-events-none`} />
      
      {/* Scalable Board Container */}
      <div 
        className="flex flex-col items-center justify-center flex-1 relative w-full"
        style={{ 
          transform: `scale(${boardScale})`,
          transformOrigin: 'center center',
        }}
      >
        {/* Top Label - shows opponent team when flipped */}
        {!hideTeamLabels && (
          <div 
            className={cn(
              "absolute -top-8 right-4 font-western text-xl tracking-wide transition-all duration-300 drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)] whitespace-nowrap",
              currentPlayer === topTeam ? (topTeam === 1 ? "text-player1" : "text-player2") + " scale-110" : "text-muted-foreground opacity-50",
              rotateForTeam2 ? "rotate-180" : ""
            )}
            style={!rotateForTeam2 ? { transform: 'rotate(180deg)' } : undefined}
          >
            {currentPlayer === topTeam && "🎯 "}Posse {topTeam}
          </div>
        )}

        {/* Diamond Board */}
        <div className="flex flex-col items-center gap-3">
          {cardsByRow.map((rowCards, rowIndex) => (
            <div 
              key={rowIndex} 
              className="flex items-center justify-center gap-4"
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
        </div>

        {/* Bottom Label - shows player's team when flipped */}
        {!hideTeamLabels && (
          <div 
            className={cn(
              "absolute -bottom-8 left-4 font-western text-xl tracking-wide transition-all duration-300 drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)] whitespace-nowrap",
              currentPlayer === bottomTeam ? (bottomTeam === 1 ? "text-player1" : "text-player2") + " scale-110" : "text-muted-foreground opacity-50",
              rotateForTeam2 ? "rotate-180" : ""
            )}
          >
            {currentPlayer === bottomTeam && "🎯 "}Posse {bottomTeam}
          </div>
        )}
      </div>
      
      {/* Bottom Zone - swap based on perspective */}
      <div className={`absolute bottom-0 left-0 right-0 h-1/4 ${flipPerspective ? 'player2-zone' : 'player1-zone'} pointer-events-none`} />
      
      {/* Zoom Control */}
      <ZoomControl 
        value={boardScale} 
        onChange={handleZoomChange}
        autoScale={autoScale}
        onReset={handleResetZoom}
      />
    </div>
  );
});
