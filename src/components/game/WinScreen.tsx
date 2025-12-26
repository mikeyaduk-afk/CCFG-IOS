import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface WinScreenProps {
  winner: 1 | 2;
  scores: { player1: number; player2: number };
  onPlayAgain: () => void;
  onNewGame: () => void;
}

export function WinScreen({ winner, scores, onPlayAgain, onNewGame }: WinScreenProps) {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-background/95 backdrop-blur-sm p-4">
      <div className="text-center">
        <h1 className="font-western text-5xl sm:text-7xl text-gold mb-4 animate-bounce-subtle">
          VICTORY!
        </h1>
        
        <div 
          className={cn(
            "text-4xl sm:text-5xl font-western mb-6",
            winner === 1 ? "text-player1" : "text-player2"
          )}
        >
          Player {winner} Wins!
        </div>
        
        {/* Final Score */}
        <div className="flex items-center justify-center gap-8 mb-8">
          <div className="text-center">
            <div className="font-western text-lg text-player1 mb-2">P1</div>
            <div className="text-4xl font-western text-foreground">{scores.player1}</div>
          </div>
          <div className="text-2xl text-muted-foreground">-</div>
          <div className="text-center">
            <div className="font-western text-lg text-player2 mb-2">P2</div>
            <div className="text-4xl font-western text-foreground">{scores.player2}</div>
          </div>
        </div>
        
        <p className="text-xl text-muted-foreground mb-8">
          They've blazed the trail across the frontier!
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button
            onClick={onPlayAgain}
            className="font-western text-lg px-8 py-6 bg-primary hover:bg-primary/90"
          >
            Play Again
          </Button>
          <Button
            variant="outline"
            onClick={onNewGame}
            className="font-western text-lg px-8 py-6"
          >
            Main Menu
          </Button>
        </div>
      </div>
    </div>
  );
}
