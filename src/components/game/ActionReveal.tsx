import { Card } from '@/types/game';
import { cn } from '@/lib/utils';
import { useMemo } from 'react';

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

// Card-specific colors for explosions
const cardColors: Record<string, { primary: string; secondary: string; glow: string }> = {
  draw: { primary: 'hsl(5, 80%, 50%)', secondary: 'hsl(15, 90%, 60%)', glow: 'hsl(5, 80%, 50%)' },
  drink: { primary: 'hsl(28, 90%, 50%)', secondary: 'hsl(38, 100%, 60%)', glow: 'hsl(28, 90%, 50%)' },
  stickem: { primary: 'hsl(195, 70%, 50%)', secondary: 'hsl(205, 80%, 60%)', glow: 'hsl(195, 70%, 50%)' },
  lasso: { primary: 'hsl(90, 55%, 40%)', secondary: 'hsl(100, 65%, 50%)', glow: 'hsl(90, 55%, 40%)' },
  ride: { primary: 'hsl(275, 55%, 50%)', secondary: 'hsl(285, 65%, 60%)', glow: 'hsl(275, 55%, 50%)' },
  sheriff: { primary: 'hsl(0, 70%, 45%)', secondary: 'hsl(10, 80%, 55%)', glow: 'hsl(0, 70%, 45%)' },
};

interface ActionRevealProps {
  card: Card;
  currentPlayer: 1 | 2;
  onPlayerClaim: (player: 1 | 2) => void;
}

// Generate random particles for explosion
function ExplosionParticles({ color }: { color: string }) {
  const particles = useMemo(() => 
    Array.from({ length: 16 }, (_, i) => {
      const angle = (i / 16) * Math.PI * 2;
      const distance = 150 + Math.random() * 100;
      return {
        id: i,
        tx: Math.cos(angle) * distance,
        ty: Math.sin(angle) * distance,
        delay: Math.random() * 0.2,
        size: 8 + Math.random() * 12,
      };
    }), []
  );

  return (
    <div className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden">
      {particles.map((p) => (
        <div
          key={p.id}
          className="absolute rounded-full"
          style={{
            width: p.size,
            height: p.size,
            backgroundColor: color,
            boxShadow: `0 0 20px ${color}`,
            animation: `particle-burst 0.8s ease-out forwards`,
            animationDelay: `${p.delay}s`,
            ['--tx' as any]: `${p.tx}px`,
            ['--ty' as any]: `${p.ty}px`,
          }}
        />
      ))}
    </div>
  );
}

export function ActionReveal({ card, currentPlayer, onPlayerClaim }: ActionRevealProps) {
  const isSheriff = card.type === 'sheriff';
  const nextPlayer = currentPlayer === 1 ? 2 : 1;
  const colors = cardColors[card.type] || cardColors.sheriff;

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
      <div className="flex-[2] flex flex-col items-center justify-center p-4 relative overflow-hidden">
        {/* Explosion Effects */}
        <ExplosionParticles color={colors.primary} />
        
        {/* Expanding rings */}
        <div 
          className="absolute w-72 h-72 rounded-full border-4 pointer-events-none"
          style={{
            borderColor: colors.primary,
            animation: 'ring-expand 0.8s ease-out forwards',
            animationDelay: '0.1s',
          }}
        />
        <div 
          className="absolute w-72 h-72 rounded-full border-4 pointer-events-none"
          style={{
            borderColor: colors.secondary,
            animation: 'ring-expand 0.8s ease-out forwards',
            animationDelay: '0.25s',
          }}
        />
        
        {/* Central burst glow */}
        <div 
          className="absolute w-80 h-80 rounded-full pointer-events-none"
          style={{
            background: `radial-gradient(circle, ${colors.glow}40 0%, transparent 70%)`,
            animation: 'explosion-burst 0.6s ease-out forwards',
          }}
        />
        
        {/* Dramatic glow effect */}
        <div 
          className="absolute w-96 h-[32rem] rounded-3xl blur-[80px] pointer-events-none"
          style={{ backgroundColor: `${colors.glow}30` }}
        />
        <div 
          className="absolute w-72 h-[26rem] rounded-3xl blur-[40px] pointer-events-none"
          style={{ backgroundColor: `${colors.primary}25` }}
        />
        
        <div 
          className="w-72 h-[26rem] sm:w-96 sm:h-[34rem] rounded-xl overflow-hidden relative z-10 animate-card-float"
          style={{
            animation: 'card-pop 0.5s cubic-bezier(0.34, 1.56, 0.64, 1), card-float 3s ease-in-out 0.5s infinite',
            boxShadow: `0 0 60px ${colors.glow}50, 0 0 100px ${colors.glow}30, 0 20px 60px rgba(0,0,0,0.6), inset 0 0 20px rgba(0,0,0,0.3)`,
            border: `3px solid ${colors.primary}80`,
          }}
        >
          {/* Animated card image */}
          <img
            src={cardImages[card.type]}
            alt={card.type}
            className="w-full h-full object-cover animate-card-pulse"
            style={{
              animation: 'card-sway 4s ease-in-out infinite, card-pulse 2s ease-in-out infinite',
            }}
            loading="eager"
            decoding="sync"
          />
          
          {/* Shimmer overlay */}
          <div 
            className="absolute inset-0 pointer-events-none"
            style={{
              background: 'linear-gradient(135deg, transparent 40%, rgba(255,255,255,0.1) 50%, transparent 60%)',
              animation: 'shimmer 3s ease-in-out infinite',
            }}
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