import { Card, CardType } from '@/types/game';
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

// Background colors for action cards (not sheriff or pathway)
const actionCardColors: Partial<Record<CardType, string>> = {
  ride: 'bg-purple-600',
  lasso: 'bg-green-600',
  draw: 'bg-red-600',
  drink: 'bg-amber-600',
  stickem: 'bg-sky-600',
};

interface ActionRevealProps {
  card: Card;
  currentPlayer: 1 | 2;
  onPlayerClaim: (player: 1 | 2) => void;
}

export function ActionReveal({ card, currentPlayer, onPlayerClaim }: ActionRevealProps) {
  const isSheriff = card.type === 'sheriff';
  const nextPlayer = currentPlayer === 1 ? 2 : 1;
  const isActionCard = card.type in actionCardColors;
  const bgColor = isActionCard ? actionCardColors[card.type] : 'bg-background/95';

  return (
    <div className={cn(
      "fixed inset-0 z-50 flex flex-col backdrop-blur-sm transition-colors duration-300",
      bgColor
    )}>
      {/* Player 2 Tap Zone (Top) */}
      <button
        onClick={() => onPlayerClaim(2)}
        className={cn(
          "flex-1 flex flex-col items-center justify-center p-4 transition-colors",
          isActionCard 
            ? "hover:bg-white/10 active:bg-white/20 border-t-4 border-white/30" 
            : "hover:bg-player2/20 active:bg-player2/40 border-t-4 border-player2/50"
        )}
        style={{ transform: 'rotate(180deg)' }}
      >
        <span className={cn(
          "font-western text-2xl mb-2",
          isActionCard ? "text-white" : (isSheriff ? "text-foreground" : "text-player2")
        )}>
          {isSheriff ? 'TAP TO CONTINUE' : 'POSSE 2'}
        </span>
        <span className={cn(
          "text-base",
          isActionCard ? "text-white/80" : (isSheriff ? (nextPlayer === 2 ? "text-player2" : "text-player1") : "text-muted-foreground")
        )}>
          {isSheriff ? `Posse ${nextPlayer}'s turn` : 'Tap if you won!'}
        </span>
      </button>

      {/* Card Display (Center) */}
      <div className={cn(
        "flex-[2] flex flex-col items-center justify-center p-4",
        isActionCard ? "bg-black/20" : "bg-secondary/50"
      )}>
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
      </div>

      {/* Player 1 Tap Zone (Bottom) */}
      <button
        onClick={() => onPlayerClaim(1)}
        className={cn(
          "flex-1 flex flex-col items-center justify-center p-4 transition-colors",
          isActionCard 
            ? "hover:bg-white/10 active:bg-white/20 border-t-4 border-white/30" 
            : "hover:bg-player1/20 active:bg-player1/40 border-t-4 border-player1/50"
        )}
      >
        <span className={cn(
          "font-western text-2xl mb-2",
          isActionCard ? "text-white" : (isSheriff ? "text-foreground" : "text-player1")
        )}>
          {isSheriff ? 'TAP TO CONTINUE' : 'POSSE 1'}
        </span>
        <span className={cn(
          "text-base",
          isActionCard ? "text-white/80" : (isSheriff ? (nextPlayer === 1 ? "text-player1" : "text-player2") : "text-muted-foreground")
        )}>
          {isSheriff ? `Posse ${nextPlayer}'s turn` : 'Tap if you won!'}
        </span>
      </button>
    </div>
  );
}
