import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface WinScreenProps {
  winner: 1 | 2;
  onPlayAgain: () => void;
  onNewGame: () => void;
}

export function WinScreen({ winner, onPlayAgain, onNewGame }: WinScreenProps) {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-b from-background/98 via-secondary/50 to-background/98 backdrop-blur-md p-4 overflow-hidden">
      {/* Celebration particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(12)].map((_, i) => (
          <div
            key={i}
            className={cn(
              "absolute w-3 h-3 rounded-full animate-bounce",
              winner === 1 ? "bg-player1" : "bg-player2"
            )}
            style={{
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
              animationDelay: `${i * 0.15}s`,
              animationDuration: `${1 + Math.random()}s`,
              opacity: 0.6,
            }}
          />
        ))}
      </div>

      {/* Glowing background effect */}
      <div 
        className={cn(
          "absolute w-96 h-96 rounded-full blur-3xl opacity-30",
          winner === 1 ? "bg-player1" : "bg-player2"
        )}
      />

      <div className="text-center relative z-10">
        {/* Trophy emoji */}
        <div className="text-6xl mb-4 animate-bounce" style={{ animationDuration: '1s' }}>🏆</div>
        
        <h1 className="font-western text-6xl sm:text-8xl text-gold mb-6 drop-shadow-[0_4px_8px_rgba(0,0,0,0.5)] animate-pulse" style={{ animationDuration: '2s' }}>
          VICTORY!
        </h1>
        
        <div 
          className={cn(
            "text-5xl sm:text-7xl font-western mb-8 drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]",
            winner === 1 ? "text-player1" : "text-player2"
          )}
        >
          Posse {winner} Wins!
        </div>
        
        <p className="text-xl text-foreground/80 mb-10 font-western">
          The fastest hand in the West! 🤠
        </p>
        
        <div className="flex flex-col gap-4 justify-center">
          <Button
            onClick={onPlayAgain}
            className="font-western text-xl px-12 py-7 bg-gradient-to-r from-primary to-rust hover:from-primary/90 hover:to-rust/90 shadow-lg shadow-primary/30 border-2 border-gold/30 transition-all hover:scale-105"
          >
            🔄 Play Again
          </Button>
          <Button
            variant="outline"
            onClick={onNewGame}
            className="font-western text-xl px-12 py-7 border-2 border-gold/50 text-gold hover:bg-gold/20 transition-all hover:scale-105"
          >
            🏠 Main Menu
          </Button>
        </div>
      </div>
    </div>
  );
}