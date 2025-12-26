import { Card } from '@/types/game';
import { cn } from '@/lib/utils';

import drawCard from '@/assets/cards/draw.png';
import drinkCard from '@/assets/cards/drink.png';
import stickemCard from '@/assets/cards/stickem.png';
import lassoCard from '@/assets/cards/lasso.png';
import rideCard from '@/assets/cards/ride.png';
import sheriffCard from '@/assets/cards/sheriff.png';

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
    <div className="fixed inset-0 z-50 flex flex-col bg-gradient-to-b from-[hsl(25,50%,5%,0.98)] via-background/98 to-[hsl(15,60%,8%,0.98)] backdrop-blur-md">
      {/* Sunset overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-[hsl(5,70%,15%,0.3)] via-transparent to-[hsl(35,70%,20%,0.2)] pointer-events-none" />
      
      {/* Player 2 Tap Zone (Top) */}
      <button
        onClick={() => onPlayerClaim(2)}
        className={cn(
          "flex-1 flex flex-col items-center justify-center p-4 transition-all duration-200 relative",
          "active:bg-player2/40",
          "border-b-4 border-player2/60"
        )}
        style={{ transform: 'rotate(180deg)' }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-player2/15 to-transparent" />
        <span 
          className={cn(
            "font-western text-3xl mb-2 relative z-10",
            isSheriff ? "text-sand" : "text-player2"
          )}
          style={{ textShadow: '0 3px 6px rgba(0,0,0,0.8)' }}
        >
          {isSheriff ? '👆 TAP TO CONTINUE' : '🎯 POSSE 2'}
        </span>
        <span 
          className={cn(
            "text-lg font-western relative z-10",
            isSheriff ? (nextPlayer === 2 ? "text-player2" : "text-player1") : "text-sand/60"
          )}
          style={{ textShadow: '0 2px 4px rgba(0,0,0,0.8)' }}
        >
          {isSheriff ? `Posse ${nextPlayer}'s turn` : 'Tap if you won!'}
        </span>
      </button>

      {/* Card Display (Center) */}
      <div className="flex-[2] flex flex-col items-center justify-center p-4 relative">
        {/* Dramatic glow effect */}
        <div className="absolute w-96 h-[32rem] bg-gold/25 rounded-3xl blur-[80px]" />
        <div className="absolute w-72 h-[26rem] bg-primary/20 rounded-3xl blur-[40px]" />
        
        <div 
          className="w-72 h-[26rem] sm:w-96 sm:h-[34rem] rounded-xl overflow-hidden relative z-10"
          style={{
            animation: 'card-pop 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)',
            boxShadow: '0 0 40px rgba(0,0,0,0.6), 0 0 80px hsl(38 100% 50% / 0.2), inset 0 0 20px rgba(0,0,0,0.3)',
            border: '3px solid hsl(38 80% 40% / 0.5)',
          }}
        >
          <img
            src={cardImages[card.type]}
            alt={card.type}
            className="w-full h-full object-cover"
            loading="eager"
            decoding="sync"
          />
        </div>
      </div>

      {/* Player 1 Tap Zone (Bottom) */}
      <button
        onClick={() => onPlayerClaim(1)}
        className={cn(
          "flex-1 flex flex-col items-center justify-center p-4 transition-all duration-200 relative",
          "active:bg-player1/40",
          "border-t-4 border-player1/60"
        )}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-player1/15 to-transparent" />
        <span 
          className={cn(
            "font-western text-3xl mb-2 relative z-10",
            isSheriff ? "text-sand" : "text-player1"
          )}
          style={{ textShadow: '0 3px 6px rgba(0,0,0,0.8)' }}
        >
          {isSheriff ? '👆 TAP TO CONTINUE' : '🎯 POSSE 1'}
        </span>
        <span 
          className={cn(
            "text-lg font-western relative z-10",
            isSheriff ? (nextPlayer === 1 ? "text-player1" : "text-player2") : "text-sand/60"
          )}
          style={{ textShadow: '0 2px 4px rgba(0,0,0,0.8)' }}
        >
          {isSheriff ? `Posse ${nextPlayer}'s turn` : 'Tap if you won!'}
        </span>
      </button>
    </div>
  );
}