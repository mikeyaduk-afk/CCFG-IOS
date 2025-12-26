import { Card } from '@/types/game';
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
  const isSheriff = card.type === 'sheriff';
  const nextPlayer = currentPlayer === 1 ? 2 : 1;

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-background/95 backdrop-blur-sm">
      {/* Player 2 Tap Zone (Top) */}
      <button
        onClick={() => onPlayerClaim(2)}
        className={cn(
          "flex-1 flex flex-col items-center justify-center p-4 transition-colors",
          "hover:bg-player2/20 active:bg-player2/40",
          "border-t-4 border-player2/50"
        )}
        style={{ transform: 'rotate(180deg)' }}
      >
        <span className="font-western text-2xl text-player2 mb-2">
          {isSheriff ? 'TAP TO CONTINUE' : 'POSSE 2'}
        </span>
        <span className="text-muted-foreground text-base">
          {isSheriff ? 'Your turn begins' : 'Tap if you won!'}
        </span>
      </button>

      {/* Card Display (Center) */}
      <div className="flex-[2] flex flex-col items-center justify-center p-4 bg-secondary/50 relative">
        {/* Turn indicator for Posse 2 (when they flipped the sheriff) - at top, upside down */}
        {isSheriff && currentPlayer === 2 && (
          <p 
            className="absolute top-4 text-xl text-player2 font-semibold animate-[fade-in_0.3s_ease-out_0.2s_both]"
            style={{ transform: 'rotate(180deg)' }}
          >
            Posse {nextPlayer}'s turn!
          </p>
        )}

        <div 
          className="w-72 h-[26rem] sm:w-96 sm:h-[34rem] rounded-xl overflow-hidden shadow-2xl border-4 border-gold"
          style={{
            animation: 'card-pop 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)'
          }}
        >
          <img
            src={cardImages[card.type]}
            alt={card.type}
            className="w-full h-full object-cover"
          />
        </div>
        
        {/* Turn indicator for Posse 1 (when they flipped the sheriff) - at bottom */}
        {isSheriff && currentPlayer === 1 && (
          <p className="absolute bottom-4 text-xl text-player1 font-semibold animate-[fade-in_0.3s_ease-out_0.2s_both]">
            Posse {nextPlayer}'s turn!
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
          {isSheriff ? 'TAP TO CONTINUE' : 'POSSE 1'}
        </span>
        <span className="text-muted-foreground text-base">
          {isSheriff ? 'Your turn begins' : 'Tap if you won!'}
        </span>
      </button>
    </div>
  );
}
