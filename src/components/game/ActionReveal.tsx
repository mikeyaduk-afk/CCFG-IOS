import { Card, CARD_DESCRIPTIONS } from '@/types/game';
import { cn } from '@/lib/utils';

import drawCard from '@/assets/cards/draw.jpg';
import drinkCard from '@/assets/cards/drink.jpg';
import stickemCard from '@/assets/cards/stickem.jpg';
import lassoCard from '@/assets/cards/lasso.jpg';
import rideCard from '@/assets/cards/ride.jpg';
import sheriffCard from '@/assets/cards/sheriff.jpg';

const cardImages: Record<string, string> = {
  draw: drawCard,
  drink: drinkCard,
  stickem: stickemCard,
  lasso: lassoCard,
  ride: rideCard,
  sheriff: sheriffCard,
};

interface ActionRevealProps {
  card: Card;
  currentPlayer: 1 | 2;
  onPlayerClaim: (player: 1 | 2) => void;
}

export function ActionReveal({ card, currentPlayer, onPlayerClaim }: ActionRevealProps) {
  const description = CARD_DESCRIPTIONS[card.type];
  const isSheriff = card.type === 'sheriff';

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-background/95 backdrop-blur-sm">
      {/* Player 2 Tap Zone (Top) */}
      <button
        onClick={() => onPlayerClaim(2)}
        className={cn(
          "flex-1 flex flex-col items-center justify-center p-4 transition-colors",
          "hover:bg-player2/20 active:bg-player2/40",
          "border-b-4 border-player2/50"
        )}
        style={{ transform: 'rotate(180deg)' }}
      >
        <span className="font-western text-2xl text-player2 mb-2">
          {isSheriff ? 'TAP TO CONTINUE' : 'PLAYER 2'}
        </span>
        <span className="text-muted-foreground text-base">
          {isSheriff ? 'Your turn begins' : 'Tap if you won!'}
        </span>
      </button>

      {/* Card Display (Center) */}
      <div className="flex-[3] flex flex-col items-center justify-center p-4 bg-secondary/50">
        <div className="w-64 h-96 sm:w-80 sm:h-[28rem] rounded-xl overflow-hidden shadow-2xl border-4 border-gold mb-4">
          <img
            src={cardImages[card.type]}
            alt={card.type}
            className="w-full h-full object-cover"
          />
        </div>
        
        <h2 className="font-western text-4xl sm:text-5xl text-gold mb-2 text-center">
          {description.title}
        </h2>
        <p className="text-2xl sm:text-3xl text-foreground/80 text-center">
          {description.action}
        </p>
        
        {isSheriff && (
          <p className="mt-4 text-xl text-accent font-semibold">
            Player {currentPlayer === 1 ? 2 : 1}'s turn!
          </p>
        )}
      </div>

      {/* Player 1 Tap Zone (Bottom) */}
      <button
        onClick={() => onPlayerClaim(1)}
        className={cn(
          "flex-1 flex flex-col items-center justify-center p-4 transition-colors",
          "hover:bg-player1/20 active:bg-player1/40",
          "border-t-4 border-player1/50"
        )}
      >
        <span className="font-western text-2xl text-player1 mb-2">
          {isSheriff ? 'TAP TO CONTINUE' : 'PLAYER 1'}
        </span>
        <span className="text-muted-foreground text-base">
          {isSheriff ? 'Your turn begins' : 'Tap if you won!'}
        </span>
      </button>
    </div>
  );
}
