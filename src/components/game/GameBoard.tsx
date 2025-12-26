import { Card, BOARD_LAYOUT, POINTS_TO_WIN } from '@/types/game';
import { GameCard } from './GameCard';
import { cn } from '@/lib/utils';

interface GameBoardProps {
  cards: Card[];
  validMoves: string[];
  currentPlayer: 1 | 2;
  scores: { player1: number; player2: number };
  onCardClick: (cardId: string) => void;
}

export function GameBoard({ cards, validMoves, currentPlayer, scores, onCardClick }: GameBoardProps) {
  const cardsByRow: Card[][] = [];
  let cardIndex = 0;
  
  BOARD_LAYOUT.forEach((cardsInRow, rowIndex) => {
    cardsByRow[rowIndex] = [];
    for (let i = 0; i < cardsInRow; i++) {
      if (cards[cardIndex]) {
        cardsByRow[rowIndex].push(cards[cardIndex]);
      }
      cardIndex++;
    }
  });

  const renderScore = (score: number) => (
    <div className="flex gap-1">
      {Array.from({ length: POINTS_TO_WIN }).map((_, i) => (
        <div 
          key={i}
          className={cn(
            "w-3 h-3 rounded-full border-2",
            i < score ? "bg-gold border-gold" : "border-muted-foreground/50"
          )}
        />
      ))}
    </div>
  );

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center gap-2 py-4">
      {/* Player 2 Zone (Top) */}
      <div className="absolute top-0 left-0 right-0 h-1/4 player2-zone pointer-events-none" />
      
      {/* Player 2 Label + Score */}
      <div className="flex flex-col items-center gap-1">
        <div 
          className={cn(
            "font-western text-lg tracking-wide transition-all duration-300",
            currentPlayer === 2 ? "text-player2 scale-110" : "text-muted-foreground opacity-50"
          )}
        >
          Player 2
        </div>
        {renderScore(scores.player2)}
      </div>
      
      {/* Diamond Board */}
      <div className="flex flex-col items-center gap-1 sm:gap-2 flex-1 justify-center">
        {cardsByRow.map((rowCards, rowIndex) => (
          <div 
            key={rowIndex} 
            className="flex items-center justify-center gap-1 sm:gap-2"
          >
            {rowCards.map(card => (
              <GameCard
                key={card.id}
                card={card}
                isValidMove={validMoves.includes(card.id)}
                onClick={() => onCardClick(card.id)}
                size="medium"
              />
            ))}
          </div>
        ))}
      </div>
      
      {/* Player 1 Label + Score */}
      <div className="flex flex-col items-center gap-1">
        {renderScore(scores.player1)}
        <div 
          className={cn(
            "font-western text-lg tracking-wide transition-all duration-300",
            currentPlayer === 1 ? "text-player1 scale-110" : "text-muted-foreground opacity-50"
          )}
        >
          Player 1
        </div>
      </div>
      
      {/* Player 1 Zone (Bottom) */}
      <div className="absolute bottom-0 left-0 right-0 h-1/4 player1-zone pointer-events-none" />
    </div>
  );
}
