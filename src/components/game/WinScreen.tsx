import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface WinScreenProps {
  winner: 1 | 2;
  onPlayAgain: () => void;
  onNewGame: () => void;
}

export function WinScreen({ winner, onPlayAgain, onNewGame }: WinScreenProps) {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-background/95 backdrop-blur-sm p-4">
      <div className="text-center">
        <h1 className="font-western text-5xl sm:text-7xl text-gold mb-4 animate-bounce-subtle">
          VICTORY!
        </h1>
        
        <div 
          className={cn(
            "text-4xl sm:text-5xl font-western mb-8",
            winner === 1 ? "text-player1" : "text-player2"
          )}
        >
          Player {winner} Wins!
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
            New Deck
          </Button>
        </div>
      </div>
    </div>
  );
}
