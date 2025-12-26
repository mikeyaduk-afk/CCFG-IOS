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
  onClick: () => void;
  size?: 'small' | 'medium' | 'large';
}

export function GameCard({ card, isValidMove, onClick, size = 'medium' }: GameCardProps) {
  const sizeClasses = {
    small: 'w-12 h-16',
    medium: 'w-16 h-22 sm:w-20 sm:h-28',
    large: 'w-24 h-32 sm:w-28 sm:h-38',
  };

  return (
    <div
      className={cn(
        'relative cursor-pointer transition-all duration-300',
        sizeClasses[size],
        isValidMove && !card.isFlipped && 'valid-move-glow animate-bounce-subtle',
        !isValidMove && !card.isFlipped && 'opacity-70'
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
        <div className="card-back absolute inset-0 rounded-lg overflow-hidden shadow-lg border-2 border-border">
          <img
            src={cardBack}
            alt="Card back"
            className="w-full h-full object-cover"
          />
        </div>
        
        {/* Card Front */}
        <div className="card-front absolute inset-0 rounded-lg overflow-hidden shadow-lg border-2 border-border">
          <img
            src={cardImages[card.type]}
            alt={card.type}
            className="w-full h-full object-cover"
          />
        </div>
      </div>
    </div>
  );
}
