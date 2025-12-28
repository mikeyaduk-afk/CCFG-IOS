import { memo, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { RefreshCw, Shuffle, Users, LogOut } from 'lucide-react';

interface MultiplayerWinScreenProps {
  winner: 1 | 2;
  isHost: boolean;
  onPlayAgainSameTeams: () => void;
  onPlayAgainRandomTeams: () => void;
  onAssignNewTeams: () => void;
  onLeave: () => void;
}

// Memoized celebration particles
const CelebrationParticles = memo(function CelebrationParticles({ winner }: { winner: 1 | 2 }) {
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
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {particles.map((p) => (
        <div
          key={p.id}
          className={cn(
            "absolute w-2 h-2 rounded-full will-change-transform",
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
});

export const MultiplayerWinScreen = memo(function MultiplayerWinScreen({
  winner,
  isHost,
  onPlayAgainSameTeams,
  onPlayAgainRandomTeams,
  onAssignNewTeams,
  onLeave,
}: MultiplayerWinScreenProps) {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-b from-[hsl(25,50%,5%,0.98)] via-background/98 to-[hsl(15,60%,8%,0.98)] backdrop-blur-md p-4 overflow-hidden animate-[fade-in_0.5s_ease-out]">
      {/* Sunset glow effect */}
      <div className="absolute inset-0 bg-gradient-to-t from-[hsl(5,80%,20%,0.3)] via-transparent to-[hsl(35,80%,25%,0.2)] pointer-events-none animate-[fade-in_1s_ease-out]" />
      
      {/* Celebration particles */}
      <CelebrationParticles winner={winner} />

      {/* Glowing background effect */}
      <div 
        className={cn(
          "absolute w-[500px] h-[500px] rounded-full blur-[100px] opacity-0",
          winner === 1 ? "bg-player1" : "bg-player2"
        )}
        style={{
          animation: 'scale-in 0.8s ease-out 0.2s forwards',
        }}
      />

      <div className="text-center relative z-10 w-full max-w-sm">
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
          className="font-western text-5xl sm:text-7xl text-gold mb-4 opacity-0"
          style={{ 
            textShadow: '0 0 30px hsl(38 100% 50% / 0.6), 0 6px 12px rgba(0,0,0,0.9)',
            animation: 'scale-in 0.6s ease-out 0.6s forwards'
          }}
        >
          VICTORY!
        </h1>
        
        <div 
          className={cn(
            "text-4xl sm:text-5xl font-western mb-6 opacity-0",
            winner === 1 ? "text-player1" : "text-player2"
          )}
          style={{ 
            textShadow: '0 4px 8px rgba(0,0,0,0.8)',
            animation: 'fade-in 0.5s ease-out 0.8s forwards'
          }}
        >
          Posse {winner} Wins!
        </div>
        
        {/* Host options */}
        {isHost ? (
          <div 
            className="flex flex-col gap-3 opacity-0"
            style={{ animation: 'fade-in 0.5s ease-out 1s forwards' }}
          >
            <Button
              onClick={onPlayAgainSameTeams}
              className="w-full font-western text-lg py-6 bg-gradient-to-b from-primary to-rust text-primary-foreground border-t border-gold/30"
            >
              <RefreshCw className="w-5 h-5 mr-2" />
              Same Posses
            </Button>
            
            <Button
              onClick={onPlayAgainRandomTeams}
              variant="outline"
              className="w-full font-western text-lg py-6 border-2 border-gold/50 text-gold bg-card/50 hover:bg-gold/20"
            >
              <Shuffle className="w-5 h-5 mr-2" />
              Random Posses
            </Button>
            
            <Button
              onClick={onAssignNewTeams}
              variant="outline"
              className="w-full font-western text-lg py-6 border-2 border-sand/30 text-sand/70 bg-card/30 hover:bg-card/50"
            >
              <Users className="w-5 h-5 mr-2" />
              Assign New Posses
            </Button>
            
            <Button
              onClick={onLeave}
              variant="ghost"
              className="w-full font-western text-lg py-6 text-sand/50 hover:text-red-400"
            >
              <LogOut className="w-5 h-5 mr-2" />
              Leave Game
            </Button>
          </div>
        ) : (
          <div 
            className="opacity-0"
            style={{ animation: 'fade-in 0.5s ease-out 1s forwards' }}
          >
            <p className="font-western text-lg text-sand/70 mb-4">
              Waiting for host to choose...
            </p>
            <Button
              onClick={onLeave}
              variant="ghost"
              className="font-western text-lg py-6 text-sand/50 hover:text-red-400"
            >
              <LogOut className="w-5 h-5 mr-2" />
              Leave Game
            </Button>
          </div>
        )}
      </div>
    </div>
  );
});
