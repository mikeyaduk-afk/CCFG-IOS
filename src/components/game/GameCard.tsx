import { memo, useMemo } from 'react';
import { Card } from '@/types/game';
import { cn } from '@/lib/utils';

// Card images (use full-res images for crisp rendering)
import cardBack from '@/assets/cards/back.png';
import drawCard from '@/assets/cards/draw.png';
import drinkCard from '@/assets/cards/drink.png';
import stickemCard from '@/assets/cards/stickem.png';
import lassoCard from '@/assets/cards/lasso.png';
import rideCard from '@/assets/cards/ride.png';
import pathwayCard from '@/assets/cards/pathway.png';
import sheriffCard from '@/assets/cards/sheriff.png';

const cardImages: Record<string, string> = {
  draw: drawCard,
  drink: drinkCard,
  stickem: stickemCard,
  lasso: lassoCard,
  ride: rideCard,
  pathway: pathwayCard,
  sheriff: sheriffCard,
};

interface GameCardProps {
  card: Card;
  isValidMove: boolean;
  isVictoryPath: boolean;
  isLossPath: boolean;
  isDimmed: boolean;
  isDealing?: boolean;
  isInitialDeal?: boolean;
  dealDelay?: number;
  shouldRotate?: boolean;
  currentPlayer?: 1 | 2;
  onClick: () => void;
}

export const GameCard = memo(function GameCard({ 
  card, 
  isValidMove, 
  isVictoryPath, 
  isLossPath, 
  isDimmed,
  isDealing = false,
  isInitialDeal = false,
  dealDelay = 0,
  shouldRotate = false,
  currentPlayer = 1,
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
        'relative cursor-pointer transition-all duration-300 rounded-md game-element',
        // Size scaled via CSS var from GameBoard to avoid transform blur
        // All valid moves glow yellow
        isValidMove && !card.isFlipped && 'valid-move-glow animate-bounce-subtle',
        isVictoryPath && 'victory-path-glow',
        isLossPath && 'loss-path-glow',
        isDimmed && 'opacity-50',
        isDealing && 'animate-deal-initial'
      )}
      style={{
        perspective: '1000px',
        animationDelay: isDealing ? `${dealDelay}ms` : '0ms',
        WebkitTapHighlightColor: 'transparent',
        width: 'calc(clamp(90px, 10vw, 115px) * var(--board-scale, 1))',
        height: 'calc(clamp(126px, 14vw, 158px) * var(--board-scale, 1))',
      }}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      onTouchEnd={(e) => {
        // Prevent ghost clicks and double-firing on mobile
        e.preventDefault();
        e.stopPropagation();
        onClick();
      }}
    >
      <div
        className={cn(
          'relative w-full h-full',
          'card-flip',
          // Only apply flip transform after dealing is complete
          // During dealing, cards must stay face-down (no flip, no transition)
          !isDealing && card.isFlipped && 'flipped',
          isDealing && 'no-flip-during-deal'
        )}
        style={{ 
          willChange: 'transform',
          // Disable transition during dealing to prevent any flip animation
          transition: isDealing ? 'none' : 'transform 0.5s'
        }}
      >
        {/* Card Back */}
        <div 
          className={cn(
            "card-back absolute inset-0 rounded-md overflow-hidden shadow-lg",
            isDealing && "opacity-100"
          )}
          style={{ 
            zIndex: isDealing ? 2 : undefined
          }}
        >
          <img
            src={cardBack}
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
            showCardFront && "flipped-card-glow",
            isDealing && "opacity-0 pointer-events-none"
          )}
          style={{
            // Ensure card front is completely hidden during dealing
            visibility: isDealing ? 'hidden' : 'visible'
          }}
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
              style={{ 
                imageRendering: 'auto',
                transform: shouldRotate && card.isFlipped ? 'rotate(180deg)' : 'none',
              }}
            />
          )}
          {/* During dealing, ensure no content is visible - card stays face-down */}
          {isDealing && (
            <div className="w-full h-full bg-transparent" />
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
