import { Card } from '@/types/game';
import { cn } from '@/lib/utils';
import { useMemo, memo, forwardRef } from 'react';
import { useSoundEffects } from '@/hooks/useSoundEffects';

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
  isGameWinningCard?: boolean;
}

// Generate random particles for explosion
const ExplosionParticles = memo(function ExplosionParticles({ color }: { color: string }) {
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
});

export const ActionReveal = memo(function ActionReveal({ card, currentPlayer, onPlayerClaim, isGameWinningCard = false }: ActionRevealProps) {
  const { playSound } = useSoundEffects();
  const isSheriff = card.type === 'sheriff';
  const nextPlayer = currentPlayer === 1 ? 2 : 1;
  const colors = cardColors[card.type] || cardColors.sheriff;

  const handleClaim = (player: 1 | 2) => {
    // Only play claimgold sound if:
    // - Not a game-winning card (victory sound will play instead)
    // - Not a sheriff card (turn ends, no celebration)
    // - The claiming player is the current player (they won the action and continue)
    const playerWonAction = player === currentPlayer;
    if (!isGameWinningCard && !isSheriff && playerWonAction) {
      playSound('claimgold');
    }
    onPlayerClaim(player);
  };

  return (
    <div className="fixed inset-0 z-[100] flex flex-col bg-background/60 backdrop-blur-xl">
      {/* Sunset overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-[hsl(5,70%,15%,0.4)] via-transparent to-[hsl(35,70%,20%,0.3)] pointer-events-none" />
      
      {/* Player 2 Tap Zone (Top) - 70% size */}
      <button
        onClick={() => handleClaim(2)}
        onTouchEnd={(e) => {
          e.preventDefault();
          handleClaim(2);
        }}
        className={cn(
          "flex-[0.4] flex flex-col items-center justify-center p-2 transition-all duration-200 relative touch-target game-element",
          "active:bg-player2/40",
          "border-t-4 border-player2/60"
        )}
        style={{ 
          transform: 'rotate(180deg)',
          WebkitTapHighlightColor: 'transparent',
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-player2/15 to-transparent" />
        <span 
          className="font-western text-2xl sm:text-lg md:text-xl lg:text-2xl mb-1 relative z-10 text-sand"
          style={{ textShadow: '0 3px 6px rgba(0,0,0,0.8)' }}
        >
          {isSheriff ? '👆 TAP TO CONTINUE' : '🎯 TAP IF YOU WON!'}
        </span>
        <span 
          className={cn(
            "text-sm sm:text-xs md:text-sm font-western relative z-10",
            isSheriff ? (nextPlayer === 2 ? "text-player2" : "text-player1") : "text-player2/80"
          )}
          style={{ textShadow: '0 2px 4px rgba(0,0,0,0.8)' }}
        >
          {isSheriff ? `${nextPlayer === 1 ? 'Red' : 'Blue'} Posse's turn` : 'Blue Posse'}
        </span>
      </button>

      {/* Card Display (Center) */}
      <div className="flex-[2] flex flex-col items-center justify-center p-4 relative overflow-hidden z-20">
        {/* Explosion Effects */}
        <ExplosionParticles color={colors.primary} />
        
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
          className="w-72 h-[26rem] sm:w-96 sm:h-[34rem] rounded-xl relative z-30"
          style={{
            animation: 'card-pop 0.15s ease-out, card-float 3s ease-in-out 0.15s infinite',
            boxShadow: `0 0 60px ${colors.glow}50, 0 0 100px ${colors.glow}30, 0 20px 60px rgba(0,0,0,0.6)`,
            border: `3px solid ${colors.primary}80`,
          }}
        >
          {/* Inner container to mask shimmer effect */}
          <div className="w-full h-full rounded-xl overflow-hidden relative">
            {/* Animated card image */}
            <img
              src={cardImages[card.type]}
              alt={card.type}
              className="w-full h-full object-cover"
              style={{
                animation: 'card-sway 4s ease-in-out infinite, card-pulse 2s ease-in-out infinite',
              }}
              loading="eager"
              decoding="sync"
            />
            {/* Light reflection effect */}
            <div 
              className="absolute inset-0 pointer-events-none"
              style={{
                background: 'linear-gradient(135deg, rgba(255,255,255,0.3) 0%, transparent 40%, transparent 60%, rgba(255,255,255,0.1) 100%)',
                animation: 'shimmer 3s ease-in-out infinite',
              }}
            />
          </div>
        </div>
      </div>

      {/* Player 1 Tap Zone (Bottom) - 70% size */}
      <button
        onClick={() => handleClaim(1)}
        onTouchEnd={(e) => {
          e.preventDefault();
          handleClaim(1);
        }}
        className={cn(
          "flex-[0.4] flex flex-col items-center justify-center p-2 transition-all duration-200 relative touch-target game-element",
          "active:bg-player1/40",
          "border-t-4 border-player1/60"
        )}
        style={{ WebkitTapHighlightColor: 'transparent' }}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-player1/15 to-transparent" />
        <span 
          className="font-western text-2xl sm:text-lg md:text-xl lg:text-2xl mb-1 relative z-10 text-sand"
          style={{ textShadow: '0 3px 6px rgba(0,0,0,0.8)' }}
        >
          {isSheriff ? '👆 TAP TO CONTINUE' : '🎯 TAP IF YOU WON!'}
        </span>
        <span 
          className={cn(
            "text-sm sm:text-xs md:text-sm font-western relative z-10",
            isSheriff ? (nextPlayer === 1 ? "text-player1" : "text-player2") : "text-player1/80"
          )}
          style={{ textShadow: '0 2px 4px rgba(0,0,0,0.8)' }}
        >
          {isSheriff ? `${nextPlayer === 1 ? 'Red' : 'Blue'} Posse's turn` : 'Red Posse'}
        </span>
      </button>
    </div>
  );
});