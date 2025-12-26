import { memo } from 'react';
import { Card } from '@/types/game';
import { cn } from '@/lib/utils';

import cardBack from '@/assets/cards/back.jpg';
import drawCard from '@/assets/cards/draw.jpg';
import drinkCard from '@/assets/cards/drink.jpg';
import stickemCard from '@/assets/cards/stickem.jpg';
import lassoCard from '@/assets/cards/lasso.jpg';
import rideCard from '@/assets/cards/ride.jpg';
import pathwayCard from '@/assets/cards/pathway.jpg';
import sheriffCard from '@/assets/cards/sheriff.jpg';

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
  onClick: () => void;
}

export const GameCard = memo(function GameCard({ 
  card, 
  isValidMove, 
  isVictoryPath, 
  isLossPath, 
  isDimmed, 
  onClick 
}: GameCardProps) {
  return (
    <div
      className={cn(
        'relative cursor-pointer transition-all duration-300',
        // Mobile-first sizing - bigger cards for touch
        'w-16 h-24 min-[400px]:w-20 min-[400px]:h-28 sm:w-24 sm:h-32 md:w-28 md:h-36',
        isValidMove && !card.isFlipped && 'valid-move-glow animate-bounce-subtle',
        !isValidMove && !card.isFlipped && !isDimmed && 'opacity-70',
        isVictoryPath && 'victory-path-glow',
        isLossPath && 'loss-path-glow',
        isDimmed && 'opacity-25'
      )}
      onClick={onClick}
      style={{ perspective: '1000px' }}
    >
      <div
        className={cn(
          'relative w-full h-full transition-transform duration-500',
          'card-flip',
          card.isFlipped && 'flipped'
        )}
      >
        {/* Card Back */}
        <div className="card-back absolute inset-0 rounded-md overflow-hidden shadow-lg border-2 border-border">
          <img
            src={cardBack}
            alt="Card back"
            className="w-full h-full object-cover"
            draggable={false}
            loading="eager"
            decoding="async"
          />
        </div>
        
        {/* Card Front */}
        <div className="card-front absolute inset-0 rounded-md overflow-hidden shadow-lg border-2 border-border">
          <img
            src={cardImages[card.type]}
            alt={card.type}
            className="w-full h-full object-cover"
            draggable={false}
            loading="eager"
            decoding="async"
          />
        </div>
      </div>
    </div>
  );
});
