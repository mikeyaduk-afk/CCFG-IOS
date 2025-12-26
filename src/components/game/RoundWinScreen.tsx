import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { POINTS_TO_WIN } from '@/types/game';

interface RoundWinScreenProps {
  winner: 1 | 2;
  scores: { player1: number; player2: number };
  onContinue: () => void;
}

export function RoundWinScreen({ winner, scores, onContinue }: RoundWinScreenProps) {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-background/95 backdrop-blur-sm p-4">
      <div className="text-center">
        <h1 className="font-western text-4xl sm:text-5xl text-gold mb-4">
          POINT!
        </h1>
        
        <div 
          className={cn(
            "text-3xl sm:text-4xl font-western mb-6",
            winner === 1 ? "text-player1" : "text-player2"
          )}
        >
          Player {winner} Scores!
        </div>
        
        {/* Score Display */}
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
        
        <p className="text-lg text-muted-foreground mb-6">
          First to {POINTS_TO_WIN} wins the game!
        </p>
        
        <Button
          onClick={onContinue}
          className="font-western text-xl px-12 py-6 bg-primary hover:bg-primary/90"
        >
          NEXT ROUND
        </Button>
      </div>
    </div>
  );
}
