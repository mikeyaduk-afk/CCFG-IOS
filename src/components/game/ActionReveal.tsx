import { Card, AudioSettings } from '@/types/game';
import { cn } from '@/lib/utils';
import { useMemo, memo, useCallback, useEffect } from 'react';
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
  audioSettings?: AudioSettings;
}

const ExplosionParticles = memo(function ExplosionParticles({ color }: { color: string }) {
  const particles = useMemo(() => 
    Array.from({ length: 8 }, (_, i) => {
      const angle = (i / 8) * Math.PI * 2;
      const distance = 120 + Math.random() * 80;
      return {
        id: i,
        tx: Math.cos(angle) * distance,
        ty: Math.sin(angle) * distance,
        delay: i * 0.05,
        size: 6 + Math.random() * 8,
      };
    }), []
  );

  return (
    <div className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden z-30" style={{ willChange: 'contents' }}>
      {particles.map((p) => (
        <div
          key={p.id}
          className="absolute rounded-full gpu-accelerated"
          style={{
            width: p.size,
            height: p.size,
            backgroundColor: color,
            boxShadow: `0 0 12px ${color}`,
            animation: `particle-burst 0.6s ease-out forwards`,
            animationDelay: `${p.delay}s`,
            ['--tx' as any]: `${p.tx}px`,
            ['--ty' as any]: `${p.ty}px`,
            transform: 'translateZ(0)',
          }}
        />
      ))}
    </div>
  );
});

export const ActionReveal = memo(function ActionReveal({ 
  card, 
  currentPlayer, 
  onPlayerClaim, 
  isGameWinningCard = false,
  audioSettings 
}: ActionRevealProps) {
  const { playSound } = useSoundEffects(audioSettings);
  const isSheriff = card.type === 'sheriff';
  const nextPlayer = currentPlayer === 1 ? 2 : 1;
  const colors = cardColors[card.type] || cardColors.sheriff;

  // Prevent body scroll when ActionReveal is visible
  useEffect(() => {
    const originalOverflow = document.body.style.overflow;
    const originalPosition = document.body.style.position;
    const scrollY = window.scrollY;
    
    document.body.style.overflow = 'hidden';
    document.body.style.position = 'fixed';
    document.body.style.top = `-${scrollY}px`;
    document.body.style.width = '100%';
    
    return () => {
      document.body.style.overflow = originalOverflow;
      document.body.style.position = originalPosition;
      document.body.style.top = '';
      document.body.style.width = '';
      window.scrollTo(0, scrollY);
    };
  }, []);

  const handleClaim = useCallback((player: 1 | 2) => {
    const playerWonAction = player === currentPlayer;
    if (!isGameWinningCard && !isSheriff && playerWonAction) {
      playSound('claimgold');
    }
    // Use requestAnimationFrame for smoother state updates
    requestAnimationFrame(() => {
    onPlayerClaim(player);
    });
  }, [currentPlayer, isGameWinningCard, isSheriff, playSound, onPlayerClaim]);

  return (
    <div className="fixed inset-0 z-[100] flex flex-col bg-background/95 gpu-accelerated overflow-hidden" style={{ animation: 'fade-in-only 0.15s ease-out', willChange: 'opacity', top: 0, left: 0, right: 0, bottom: 0, position: 'fixed' }}>
      {/* Background Atmosphere - simplified for performance */}
      <div 
        className="absolute inset-0 pointer-events-none opacity-25 blur-[80px]"
        style={{ 
          background: `radial-gradient(circle at center, ${colors.glow}, transparent 70%)`,
          willChange: 'opacity',
        }}
      />
      
      {/* Player 2 Zone (Top) */}
      <button
        onClick={() => handleClaim(2)}
        onTouchEnd={(e) => {
          e.preventDefault();
          handleClaim(2);
        }}
        className={cn(
          "h-[20vh] md:h-[15vh] flex flex-col items-center justify-center p-2 relative touch-target game-element z-50",
          "active:bg-player2/40 border-t-4 border-player2/60"
        )}
        style={{ 
          transform: 'rotate(180deg)',
          WebkitTapHighlightColor: 'transparent',
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-player2/15 to-transparent" />
        <span className="font-western text-2xl md:text-3xl mb-1 relative z-10 text-sand" style={{ textShadow: '0 3px 6px rgba(0,0,0,0.8)' }}>
          {isSheriff ? '👆 TAP TO CONTINUE' : '🎯 TAP IF YOU WON!'}
        </span>
        <span className="text-sm md:text-base font-western relative z-10 text-player2/80" style={{ textShadow: '0 2px 4px rgba(0,0,0,0.8)' }}>
          {isSheriff ? `${nextPlayer === 1 ? 'Red' : 'Blue'} Posse's turn` : 'Blue Posse'}
        </span>
      </button>

      {/* Central Card Area */}
      <div className="flex-1 flex flex-col items-center justify-center p-4 relative overflow-hidden z-40">
        <ExplosionParticles color={colors.primary} />
        
        <div 
          className="absolute w-[400px] h-[400px] md:w-[600px] md:h-[600px] rounded-full blur-[60px] md:blur-[80px] pointer-events-none z-0 opacity-30"
          style={{ 
            backgroundColor: colors.glow, 
            animation: 'pulse 3s ease-in-out infinite',
            willChange: 'opacity, transform',
          }}
        />
        
        {/* Fixed-size container to prevent flexbox shift */}
        <div className="w-72 h-[26rem] sm:w-96 sm:h-[34rem] md:w-[32rem] md:h-[44rem] flex items-center justify-center relative z-40">
          <div 
            className="w-full h-full rounded-xl relative gpu-accelerated"
          style={{
              animation: 'card-pop-scale 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
              boxShadow: `0 0 60px ${colors.glow}50, 0 20px 60px rgba(0,0,0,0.7)`,
            border: `4px solid ${colors.primary}90`,
              willChange: 'transform, opacity',
              transformOrigin: 'center center',
          }}
        >
          <div className="w-full h-full rounded-xl overflow-hidden relative">
            <img
              src={cardImages[card.type]}
              alt={card.type}
              className="w-full h-full object-cover"
              loading="eager"
              decoding="sync"
              style={{ 
                imageRendering: 'auto',
                transform: currentPlayer === 2 ? 'rotate(180deg)' : 'none',
              }}
            />
            <div 
              className="absolute inset-0 pointer-events-none" 
              style={{ 
                background: 'linear-gradient(135deg, rgba(255,255,255,0.2) 0%, transparent 50%, rgba(255,255,255,0.05) 100%)',
                animation: 'shimmer 3s ease-in-out infinite',
                willChange: 'transform',
              }} 
            />
          </div>
          </div>
        </div>
      </div>

      {/* Player 1 Zone (Bottom) */}
      <button
        onClick={() => handleClaim(1)}
        onTouchEnd={(e) => {
          e.preventDefault();
          handleClaim(1);
        }}
        className={cn(
          "h-[20vh] md:h-[15vh] flex flex-col items-center justify-center p-2 relative touch-target game-element z-50",
          "active:bg-player1/40 border-t-4 border-player1/60"
        )}
        style={{ 
          WebkitTapHighlightColor: 'transparent' 
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-player1/15 to-transparent" />
        <span className="font-western text-2xl md:text-3xl mb-1 relative z-10 text-sand" style={{ textShadow: '0 3px 6px rgba(0,0,0,0.8)' }}>
          {isSheriff ? '👆 TAP TO CONTINUE' : '🎯 TAP IF YOU WON!'}
        </span>
        <span className="text-sm md:text-base font-western relative z-10 text-player1/80" style={{ textShadow: '0 2px 4px rgba(0,0,0,0.8)' }}>
          {isSheriff ? `${nextPlayer === 1 ? 'Red' : 'Blue'} Posse's turn` : 'Red Posse'}
        </span>
      </button>
    </div>
  );
});
