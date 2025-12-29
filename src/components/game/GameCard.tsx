import { memo, useMemo } from 'react';
import { Card } from '@/types/game';
import { cn } from '@/lib/utils';

// Small card images (for game board)
import cardBackSmall from '@/assets/cards/small/back.png';
import drawCardSmall from '@/assets/cards/small/draw.png';
import drinkCardSmall from '@/assets/cards/small/drink.png';
import stickemCardSmall from '@/assets/cards/small/stickem.png';
import lassoCardSmall from '@/assets/cards/small/lasso.png';
import rideCardSmall from '@/assets/cards/small/ride.png';
import pathwayCardSmall from '@/assets/cards/small/pathway.png';
import sheriffCardSmall from '@/assets/cards/small/sheriff.png';

const cardImages: Record<string, string> = {
  draw: drawCardSmall,
  drink: drinkCardSmall,
  stickem: stickemCardSmall,
  lasso: lassoCardSmall,
  ride: rideCardSmall,
  pathway: pathwayCardSmall,
  sheriff: sheriffCardSmall,
};

interface GameCardProps {
  card: Card;
  isValidMove: boolean;
  isVictoryPath: boolean;
  isLossPath: boolean;
  isDimmed: boolean;
  isDealing?: boolean;
  dealDelay?: number;
  onClick: () => void;
}

export const GameCard = memo(function GameCard({ 
  card, 
  isValidMove, 
  isVictoryPath, 
  isLossPath, 
  isDimmed,
  isDealing = false,
  dealDelay = 0,
  onClick 
}: GameCardProps) {
  // Memoize random delay to avoid recalculating on every render
  const shimmerDelay = useMemo(() => `${Math.random() * 2}s`, [card.id]);
  
  // Don't show card front content until dealing animation is complete
  // This prevents players from seeing the new card types during dealing
  const showCardFront = !isDealing && card.isFlipped;
  
  return (
    <div
      className={cn(
        'relative cursor-pointer transition-all duration-300 rounded-md game-element gpu-accelerated',
        // Consistent base size - scaling is handled by parent container
        'w-[90px] h-[126px] sm:w-[100px] sm:h-[140px] lg:w-[115px] lg:h-[158px]',
        isValidMove && !card.isFlipped && 'valid-move-glow animate-bounce-subtle',
        isVictoryPath && 'victory-path-glow',
        isLossPath && 'loss-path-glow',
        isDimmed && 'opacity-50',
        isDealing && 'animate-deal-in'
      )}
      onClick={onClick}
      onTouchEnd={(e) => {
        // Prevent ghost clicks on mobile
        e.preventDefault();
        onClick();
      }}
      style={{ 
        perspective: '1000px',
        animationDelay: isDealing ? `${dealDelay}ms` : '0ms',
        WebkitTapHighlightColor: 'transparent',
      }}
    >
      <div
        className={cn(
          'relative w-full h-full transition-transform duration-500',
          'card-flip',
          // Only apply flip transform after dealing is complete
          !isDealing && card.isFlipped && 'flipped'
        )}
        style={{ willChange: 'transform' }}
      >
        {/* Card Back */}
        <div className="card-back absolute inset-0 rounded-md overflow-hidden shadow-lg">
          <img
            src={cardBackSmall}
            alt="Card back"
            className="w-full h-full object-cover rounded-md"
            draggable={false}
            loading="eager"
            decoding="sync"
            style={{ imageRendering: 'auto' }}
          />
        </div>
        
        {/* Card Front - only render content when not dealing to prevent early reveal */}
        <div 
          className={cn(
            "card-front absolute inset-0 rounded-md",
            showCardFront && "flipped-card-glow"
          )}
        >
          {/* Only show card image when not dealing - prevents seeing card type during deal animation */}
          {!isDealing && (
            <img
              src={cardImages[card.type]}
              alt={card.type}
              className="w-full h-full object-cover rounded-md"
              draggable={false}
              loading="eager"
              decoding="sync"
              style={{ imageRendering: 'auto' }}
            />
          )}
          
          {/* Shimmer overlay on flipped cards */}
          {showCardFront && (
            <div 
              className="absolute inset-0 pointer-events-none overflow-hidden rounded-md"
            >
              <div 
                className="absolute inset-0 w-[200%]"
                style={{
                  background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.08) 50%, transparent 100%)',
                  animation: 'shimmer 4s ease-in-out infinite',
                  animationDelay: shimmerDelay,
                }}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
});
