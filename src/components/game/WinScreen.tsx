import { memo, useMemo, useState, forwardRef } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Card, SeriesState } from '@/types/game';
import { BoardReveal } from './BoardReveal';
import { useSoundEffects } from '@/hooks/useSoundEffects';

interface WinScreenProps {
  winner: 1 | 2;
  onPlayAgain: () => void;
  onChangeDeck: () => void;
  onNewGame: () => void;
  isMultiplayer?: boolean;
  isHost?: boolean;
  cards?: Card[];
  victoryPathCards?: string[];
  // Series props
  seriesState?: SeriesState;
  onContinueSameDeck?: () => void;
  onContinueNewDeck?: () => void;
}

// Memoized celebration particles with forwardRef
const CelebrationParticles = memo(forwardRef<HTMLDivElement, { winner: 1 | 2 }>(
  function CelebrationParticles({ winner }, ref) {
    const particles = useMemo(() => 
      Array.from({ length: 30 }, (_, i) => ({
        id: i,
        top: `${Math.random() * 100}%`,
        left: `${Math.random() * 100}%`,
        duration: `${2 + Math.random() * 3}s`,
        delay: `${0.5 + Math.random() * 2}s`,
      })), []
    );

    return (
      <div ref={ref} className="absolute inset-0 overflow-hidden pointer-events-none">
        {particles.map((p) => (
          <div
            key={p.id}
            className={cn(
              "absolute w-2 h-2 rounded-full will-change-transform gpu-accelerated",
              winner === 1 ? "bg-player1" : "bg-player2"
            )}
            style={{
              top: p.top,
              left: p.left,
              animation: `float ${p.duration} ease-in-out infinite`,
              animationDelay: p.delay,
              opacity: 0,
              animationFillMode: 'forwards',
            }}
          />
        ))}
      </div>
    );
  }
));

export const WinScreen = memo(function WinScreen({ 
  winner, 
  onPlayAgain, 
  onChangeDeck,
  onNewGame, 
  isMultiplayer = false, 
  isHost = false,
  cards = [],
  victoryPathCards = [],
  seriesState,
  onContinueSameDeck,
  onContinueNewDeck
}: WinScreenProps) {
  const [showBoardReveal, setShowBoardReveal] = useState(false);
  const canPlayAgain = !isMultiplayer || isHost;
  const { playSound } = useSoundEffects();

  const handleRevealBoard = () => {
    playSound('menu');
    setShowBoardReveal(true);
  };

  // Determine if this is a series game and what phase we're in
  const isSeriesGame = seriesState?.enabled ?? false;
  const isSeriesComplete = seriesState?.isComplete ?? false;
  const seriesWinner = seriesState?.seriesWinner ?? null;
  const currentGame = seriesState?.currentGame ?? 1;
  const scores = seriesState?.scores ?? { posse1: 0, posse2: 0 };
  
  // Determine if this is a tie-breaker (final showdown)
  const isFinalShowdown = currentGame === 3 && scores.posse1 === 1 && scores.posse2 === 1;

  // Get the appropriate message based on series state
  const getSeriesMessage = () => {
    if (!isSeriesGame) return null;
    
    if (isSeriesComplete && seriesWinner) {
      const winnerName = seriesWinner === 1 ? 'Red Posse' : 'Blue Posse';
      return { 
        title: '🏆 SERIES CHAMPION! 🏆', 
        subtitle: `${winnerName} wins the Best of 3!` 
      };
    }
    
    return null;
  };

  const seriesMessage = getSeriesMessage();

  // Determine button labels based on game state
  const getNextGameLabel = () => {
    if (isFinalShowdown || (currentGame === 2 && scores.posse1 !== scores.posse2)) {
      return 'Final Showdown';
    }
    return `Game ${currentGame + 1}`;
  };

  return (
    <>
      {/* Victory screen - always rendered once game is over */}
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-b from-[hsl(25,50%,5%)] via-background to-[hsl(15,60%,8%)] p-4 overflow-hidden">
      {/* Sunset glow effect */}
      <div className="absolute inset-0 bg-gradient-to-t from-[hsl(5,80%,20%,0.3)] via-transparent to-[hsl(35,80%,25%,0.2)] pointer-events-none animate-[fade-in_1s_ease-out]" />
      
      {/* Celebration dust particles - memoized */}
      <CelebrationParticles winner={seriesWinner ?? winner} />

      {/* Glowing background effect */}
      <div 
        className={cn(
          "absolute w-[500px] h-[500px] rounded-full blur-[100px] opacity-0",
          (seriesWinner ?? winner) === 1 ? "bg-player1" : "bg-player2"
        )}
        style={{
          animation: 'scale-in 0.8s ease-out 0.2s forwards',
        }}
      />

      <div className="text-center relative z-10">
        {/* Decorative frame */}
        <div 
          className="absolute -inset-12 border-4 border-gold/30 rounded-sm bg-gradient-to-b from-card/30 to-transparent -z-10 opacity-0"
          style={{ 
            boxShadow: 'inset 0 0 40px rgba(0,0,0,0.6)',
            animation: 'fade-in 0.6s ease-out 0.3s forwards',
          }}
        />
        
        {/* Trophy */}
        <div 
          className="text-7xl mb-4 opacity-0" 
          style={{ 
            filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.8))',
            animation: 'scale-in 0.5s ease-out 0.4s forwards, bounce 1s ease-in-out 0.9s infinite'
          }}
        >🏆</div>
        
        <p 
          className="font-western text-sm text-dust/60 tracking-[0.3em] mb-2 opacity-0"
          style={{ animation: 'fade-in 0.4s ease-out 0.5s forwards' }}
        >★ WINNER ★</p>
        
        <h1 
          className="font-western text-7xl sm:text-9xl text-gold mb-4 opacity-0"
          style={{ 
            textShadow: '0 0 30px hsl(38 100% 50% / 0.6), 0 6px 12px rgba(0,0,0,0.9), 3px 3px 0 hsl(25,60%,20%)',
            animation: 'scale-in 0.6s ease-out 0.6s forwards, pulse 2s ease-in-out 1.2s infinite'
          }}
        >
          VICTORY!
        </h1>
        
        <div 
          className={cn(
            "text-5xl sm:text-7xl font-western mb-4 opacity-0",
            winner === 1 ? "text-player1" : "text-player2"
          )}
          style={{ 
            textShadow: '0 4px 8px rgba(0,0,0,0.8)',
            animation: 'fade-in 0.5s ease-out 0.8s forwards'
          }}
        >
          {winner === 1 ? 'Red Posse' : 'Blue Posse'}
        </div>

        {/* Series Score Display */}
        {isSeriesGame && (
          <div 
            className="mb-4 opacity-0"
            style={{ animation: 'fade-in 0.5s ease-out 0.9s forwards' }}
          >
            {seriesMessage ? (
              <div className="text-center">
                <p className="font-western text-2xl text-gold">{seriesMessage.title}</p>
                <p className="font-western text-lg text-sand/80">{seriesMessage.subtitle}</p>
              </div>
            ) : (
              <div className="flex items-center justify-center gap-4 bg-card/50 rounded-lg px-6 py-3 border border-gold/30">
                <span className="font-western text-xl text-player1">{scores.posse1}</span>
                <span className="text-gold">-</span>
                <span className="font-western text-xl text-player2">{scores.posse2}</span>
              </div>
            )}
          </div>
        )}
        
        <p 
          className="text-xl text-sand/70 mb-8 font-western tracking-wide opacity-0"
          style={{ 
            textShadow: '0 2px 4px rgba(0,0,0,0.8)',
            animation: 'fade-in 0.5s ease-out 1s forwards'
          }}
        >
          {isSeriesComplete ? 'The undisputed gunslingers!' : 'The fastest hand in the West!'} 🤠
        </p>
        
        <div 
          className="flex flex-col gap-4 justify-center opacity-0"
          style={{ animation: 'fade-in 0.5s ease-out 1.2s forwards' }}
        >
          {/* Reveal Board Button - always shown */}
          {cards.length > 0 && (
            <Button
              onClick={handleRevealBoard}
              variant="outline"
              className="font-western text-xl px-12 py-7 border-2 border-gold/50 text-gold bg-card/50 hover:bg-gold/20 shadow-[0_4px_0_hsl(30,40%,12%),0_8px_20px_rgba(0,0,0,0.4)] transition-all hover:translate-y-1"
              style={{ textShadow: '0 2px 4px rgba(0,0,0,0.5)' }}
            >
              🃏 Reveal the Board
            </Button>
          )}

          {/* Series-specific buttons */}
          {isSeriesGame && !isSeriesComplete && canPlayAgain && (
            <>
              {onContinueSameDeck && (
                <Button
                  onClick={onContinueSameDeck}
                  className="font-western text-xl px-12 py-7 bg-gradient-to-b from-primary to-rust text-primary-foreground shadow-[0_4px_0_hsl(8,75%,30%),0_8px_20px_rgba(0,0,0,0.5)] border-t border-gold/30 transition-all hover:translate-y-1 hover:shadow-[0_2px_0_hsl(8,75%,30%),0_4px_10px_rgba(0,0,0,0.5)]"
                  style={{ textShadow: '0 2px 4px rgba(0,0,0,0.5)' }}
                >
                  🔥 Continue to {getNextGameLabel()} (Same Deck)
                </Button>
              )}
              {onContinueNewDeck && (
                <Button
                  variant="outline"
                  onClick={onContinueNewDeck}
                  className="font-western text-xl px-12 py-7 border-2 border-gold/50 text-gold bg-card/50 hover:bg-gold/20 shadow-[0_4px_0_hsl(30,40%,12%),0_8px_20px_rgba(0,0,0,0.4)] transition-all hover:translate-y-1"
                  style={{ textShadow: '0 2px 4px rgba(0,0,0,0.5)' }}
                >
                  🎴 Continue to {getNextGameLabel()} (New Deck)
                </Button>
              )}
            </>
          )}

          {/* Normal game buttons (non-series OR series complete) */}
          {(!isSeriesGame || isSeriesComplete) && canPlayAgain && (
            <>
              <Button
                onClick={onPlayAgain}
                className="font-western text-xl px-12 py-7 bg-gradient-to-b from-primary to-rust text-primary-foreground shadow-[0_4px_0_hsl(8,75%,30%),0_8px_20px_rgba(0,0,0,0.5)] border-t border-gold/30 transition-all hover:translate-y-1 hover:shadow-[0_2px_0_hsl(8,75%,30%),0_4px_10px_rgba(0,0,0,0.5)]"
                style={{ textShadow: '0 2px 4px rgba(0,0,0,0.5)' }}
              >
                🔄 Play Again
              </Button>
              {/* Only show Change Deck for non-series games (series complete goes to menu via Play Again) */}
              {!isMultiplayer && !isSeriesComplete && (
                <Button
                  variant="outline"
                  onClick={onChangeDeck}
                  className="font-western text-xl px-12 py-7 border-2 border-gold/50 text-gold bg-card/50 hover:bg-gold/20 shadow-[0_4px_0_hsl(30,40%,12%),0_8px_20px_rgba(0,0,0,0.4)] transition-all hover:translate-y-1"
                  style={{ textShadow: '0 2px 4px rgba(0,0,0,0.5)' }}
                >
                  🎴 Change Deck
                </Button>
              )}
            </>
          )}

          {/* Waiting message for non-host multiplayer */}
          {!canPlayAgain && (
            <div className="font-western text-lg text-sand/70 text-center py-4">
              Waiting for host to start rematch...
            </div>
          )}

          {/* Main Menu / Leave Game button - always shown */}
          <Button
            variant="outline"
            onClick={onNewGame}
            className="font-western text-xl px-12 py-7 border-2 border-gold/50 text-gold bg-card/50 hover:bg-gold/20 shadow-[0_4px_0_hsl(30,40%,12%),0_8px_20px_rgba(0,0,0,0.4)] transition-all hover:translate-y-1"
            style={{ textShadow: '0 2px 4px rgba(0,0,0,0.5)' }}
          >
            🏠 {isMultiplayer ? 'Leave Game' : 'Main Menu'}
          </Button>
        </div>
      </div>
    </div>

    {/* Board reveal - layered on top when shown */}
    {showBoardReveal && cards.length > 0 && (
      <BoardReveal
        cards={cards}
        victoryPathCards={victoryPathCards}
        winner={winner}
        onBack={() => setShowBoardReveal(false)}
      />
    )}
  </>
  );
});