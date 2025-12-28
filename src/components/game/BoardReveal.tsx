import { memo, useMemo, forwardRef } from 'react';
import { Card, BOARD_LAYOUT } from '@/types/game';
import { ArrowLeft } from 'lucide-react';
import { cn } from '@/lib/utils';

// Card images
import backCard from '@/assets/cards/small/back.png';
import drawCard from '@/assets/cards/small/draw.png';
import drinkCard from '@/assets/cards/small/drink.png';
import stickemCard from '@/assets/cards/small/stickem.png';
import lassoCard from '@/assets/cards/small/lasso.png';
import rideCard from '@/assets/cards/small/ride.png';
import pathwayCard from '@/assets/cards/small/pathway.png';
import sheriffCard from '@/assets/cards/small/sheriff.png';

const cardImages: Record<string, string> = {
  back: backCard,
  draw: drawCard,
  drink: drinkCard,
  stickem: stickemCard,
  lasso: lassoCard,
  ride: rideCard,
  pathway: pathwayCard,
  sheriff: sheriffCard,
};

interface BoardRevealProps {
  cards: Card[];
  victoryPathCards: string[];
  winner: 1 | 2;
  onBack: () => void;
}

// Get gap class based on row size
const getRowGapClass = (rowSize: number): string => {
  switch (rowSize) {
    case 2:
      return 'gap-6 sm:gap-12 md:gap-20';
    case 3:
      return 'gap-4 sm:gap-8 md:gap-12';
    case 4:
      return 'gap-3 sm:gap-6 md:gap-10';
    default:
      return 'gap-2 sm:gap-4 md:gap-6';
  }
};

export const BoardReveal = memo(forwardRef<HTMLDivElement, BoardRevealProps>(
  function BoardReveal({ cards, victoryPathCards, winner, onBack }, ref) {
    const victoryPathSet = useMemo(() => new Set(victoryPathCards), [victoryPathCards]);

    // Organize cards by row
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

    // Count card types for luck display
    const cardCounts = useMemo(() => {
      const counts: Record<string, number> = {};
      cards.forEach(card => {
        counts[card.type] = (counts[card.type] || 0) + 1;
      });
      return counts;
    }, [cards]);

  const loser = winner === 1 ? 2 : 1;

  return (
    <div 
      ref={ref}
      className="fixed inset-0 z-[60] flex flex-col bg-gradient-to-b from-[hsl(25,50%,8%)] via-background to-[hsl(15,60%,10%)] p-4 overflow-y-auto animate-[fade-in_0.2s_ease-out]"
    >
      {/* Back button and title */}
      <div className="mb-4 shrink-0">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-sand hover:text-gold transition-colors font-western text-lg mb-2"
        >
          <ArrowLeft className="w-8 h-8" />
          <span>Back</span>
        </button>
        <h2 
          className="font-western text-2xl sm:text-3xl text-gold ml-10"
          style={{ textShadow: '0 0 20px hsl(38 100% 50% / 0.4), 0 4px 8px rgba(0,0,0,0.8)' }}
        >
          THE CARDS YOU DREW
        </h2>
        <p className="text-sand/70 text-sm mt-1 font-western ml-10">
          Winning trail highlighted in green
        </p>
      </div>

      {/* Board display */}
      <div className="flex-1 flex flex-col items-center justify-center gap-2 sm:gap-3 min-h-0">
        {/* Team 2 label - right way up on this screen */}
        <div 
          className={cn(
            "font-western text-lg mb-2 flex items-center gap-2",
            winner === 2 
              ? "text-player2 animate-pulse" 
              : "text-player2 opacity-70",
          )}
          style={winner === 2 ? { 
            textShadow: '0 0 20px hsl(217 91% 60% / 0.8), 0 0 40px hsl(217 91% 60% / 0.5)' 
          } : undefined}
        >
          {winner === 2 ? "🤠" : "💀"} Posse 2 {winner === 2 && "🤠"}
        </div>

        {cardsByRow.map((rowCards, rowIndex) => (
          <div 
            key={rowIndex} 
            className={`flex items-center justify-center ${getRowGapClass(rowCards.length)}`}
          >
            {rowCards.map((card) => {
              const isWinningPath = victoryPathSet.has(card.id);
              
              return (
                <div
                  key={card.id}
                  className={cn(
                    "relative rounded-lg overflow-hidden transition-all duration-300",
                    "w-14 h-20 sm:w-16 sm:h-24 md:w-20 md:h-28",
                    isWinningPath && "ring-4 scale-110 z-10 ring-green-500 shadow-[0_0_20px_rgba(34,197,94,0.5)]",
                    !isWinningPath && "opacity-60"
                  )}
                >
                  <img
                    src={cardImages[card.type]}
                    alt={card.type}
                    className="w-full h-full object-cover"
                  />
                </div>
              );
            })}
          </div>
        ))}

        {/* Team 1 label */}
        <div 
          className={cn(
            "font-western text-lg mt-2 flex items-center gap-2",
            winner === 1 
              ? "text-player1 animate-pulse" 
              : "text-player1 opacity-70",
          )}
          style={winner === 1 ? { 
            textShadow: '0 0 20px hsl(0 72% 51% / 0.8), 0 0 40px hsl(0 72% 51% / 0.5)' 
          } : undefined}
        >
          {winner === 1 ? "🤠" : "💀"} Posse 1 {winner === 1 && "🤠"}
        </div>
      </div>

      {/* Card breakdown */}
      <div className="mt-4 pb-4 flex justify-center gap-3 flex-wrap shrink-0">
        {Object.entries(cardCounts).map(([type, count]) => (
          <div key={type} className="flex items-center gap-1 bg-card/50 px-2 py-1 rounded">
            <img src={cardImages[type]} alt={type} className="w-6 h-8 rounded" />
            <span className="text-xs font-western text-gold">×{count}</span>
          </div>
        ))}
      </div>
    </div>
  );
}));