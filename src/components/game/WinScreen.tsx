import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface WinScreenProps {
  winner: 1 | 2;
  onPlayAgain: () => void;
  onNewGame: () => void;
}

export function WinScreen({ winner, onPlayAgain, onNewGame }: WinScreenProps) {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-b from-[hsl(25,50%,5%,0.98)] via-background/98 to-[hsl(15,60%,8%,0.98)] backdrop-blur-md p-4 overflow-hidden">
      {/* Sunset glow effect */}
      <div className="absolute inset-0 bg-gradient-to-t from-[hsl(5,80%,20%,0.3)] via-transparent to-[hsl(35,80%,25%,0.2)] pointer-events-none" />
      
      {/* Celebration dust particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(30)].map((_, i) => (
          <div
            key={i}
            className={cn(
              "absolute w-2 h-2 rounded-full",
              winner === 1 ? "bg-player1" : "bg-player2"
            )}
            style={{
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
              animation: `float ${2 + Math.random() * 3}s ease-in-out infinite`,
              animationDelay: `${Math.random() * 2}s`,
              opacity: 0.4 + Math.random() * 0.3,
            }}
          />
        ))}
      </div>

      {/* Glowing background effect */}
      <div 
        className={cn(
          "absolute w-[500px] h-[500px] rounded-full blur-[100px] opacity-30",
          winner === 1 ? "bg-player1" : "bg-player2"
        )}
      />

      <div className="text-center relative z-10">
        {/* Decorative frame */}
        <div className="absolute -inset-12 border-4 border-gold/30 rounded-sm bg-gradient-to-b from-card/30 to-transparent -z-10"
          style={{ boxShadow: 'inset 0 0 40px rgba(0,0,0,0.6)' }}
        />
        
        {/* Trophy */}
        <div className="text-7xl mb-4" style={{ 
          filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.8))',
          animation: 'bounce 1s ease-in-out infinite'
        }}>🏆</div>
        
        <p className="font-western text-sm text-dust/60 tracking-[0.3em] mb-2">★ WINNER ★</p>
        
        <h1 
          className="font-western text-7xl sm:text-9xl text-gold mb-4"
          style={{ 
            textShadow: '0 0 30px hsl(38 100% 50% / 0.6), 0 6px 12px rgba(0,0,0,0.9), 3px 3px 0 hsl(25,60%,20%)',
            animation: 'pulse 2s ease-in-out infinite'
          }}
        >
          VICTORY!
        </h1>
        
        <div 
          className={cn(
            "text-5xl sm:text-7xl font-western mb-6",
            winner === 1 ? "text-player1" : "text-player2"
          )}
          style={{ textShadow: '0 4px 8px rgba(0,0,0,0.8)' }}
        >
          Posse {winner} Wins!
        </div>
        
        <p className="text-xl text-sand/70 mb-10 font-western tracking-wide"
          style={{ textShadow: '0 2px 4px rgba(0,0,0,0.8)' }}>
          The fastest hand in the West! 🤠
        </p>
        
        <div className="flex flex-col gap-4 justify-center">
          <Button
            onClick={onPlayAgain}
            className="font-western text-xl px-12 py-7 bg-gradient-to-b from-primary to-rust text-primary-foreground shadow-[0_4px_0_hsl(8,75%,30%),0_8px_20px_rgba(0,0,0,0.5)] border-t border-gold/30 transition-all hover:translate-y-1 hover:shadow-[0_2px_0_hsl(8,75%,30%),0_4px_10px_rgba(0,0,0,0.5)]"
            style={{ textShadow: '0 2px 4px rgba(0,0,0,0.5)' }}
          >
            🔄 Play Again
          </Button>
          <Button
            variant="outline"
            onClick={onNewGame}
            className="font-western text-xl px-12 py-7 border-2 border-gold/50 text-gold bg-card/50 hover:bg-gold/20 shadow-[0_4px_0_hsl(30,40%,12%),0_8px_20px_rgba(0,0,0,0.4)] transition-all hover:translate-y-1"
            style={{ textShadow: '0 2px 4px rgba(0,0,0,0.5)' }}
          >
            🏠 Main Menu
          </Button>
        </div>
      </div>
    </div>
  );
}