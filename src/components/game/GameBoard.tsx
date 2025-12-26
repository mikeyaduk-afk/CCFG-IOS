import { Card, BOARD_LAYOUT } from '@/types/game';
import { GameCard } from './GameCard';
import { cn } from '@/lib/utils';

interface GameBoardProps {
  cards: Card[];
  validMoves: string[];
  currentPlayer: 1 | 2;
  victoryPathCards: string[];
  lossPathCards: string[];
  showingPath: boolean;
  onCardClick: (cardId: string) => void;
}

export function GameBoard({ cards, validMoves, currentPlayer, victoryPathCards, lossPathCards, showingPath, onCardClick }: GameBoardProps) {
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

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center gap-2 py-4">
      {/* Player 2 Zone (Top) */}
      <div className="absolute top-0 left-0 right-0 h-1/4 player2-zone pointer-events-none" />
      
      {/* Diamond Board */}
      <div className="flex flex-col items-center gap-2 flex-1 justify-center relative">
        {/* Player 2 Label - Top Right, Upside Down */}
        <div 
          className={cn(
            "absolute -top-2 right-4 font-western text-lg tracking-wide transition-all duration-300",
            currentPlayer === 2 ? "text-player2 scale-110" : "text-muted-foreground opacity-50"
          )}
          style={{ transform: 'rotate(180deg)' }}
        >
          Blue Posse
        </div>

        {cardsByRow.map((rowCards, rowIndex) => (
          <div 
            key={rowIndex} 
            className="flex items-center justify-center gap-2"
          >
            {rowCards.map(card => (
              <GameCard
                key={card.id}
                card={card}
                isValidMove={validMoves.includes(card.id)}
                isVictoryPath={victoryPathCards.includes(card.id)}
                isLossPath={lossPathCards.includes(card.id)}
                isDimmed={showingPath && !victoryPathCards.includes(card.id) && !lossPathCards.includes(card.id)}
                onClick={() => onCardClick(card.id)}
              />
            ))}
          </div>
        ))}

        {/* Player 1 Label - Bottom Left */}
        <div 
          className={cn(
            "absolute -bottom-2 left-4 font-western text-lg tracking-wide transition-all duration-300",
            currentPlayer === 1 ? "text-player1 scale-110" : "text-muted-foreground opacity-50"
          )}
        >
          Red Posse
        </div>
      </div>
      
      {/* Player 1 Zone (Bottom) */}
      <div className="absolute bottom-0 left-0 right-0 h-1/4 player1-zone pointer-events-none" />
    </div>
  );
}
