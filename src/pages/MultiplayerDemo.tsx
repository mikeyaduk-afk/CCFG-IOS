import { useState, useMemo } from 'react';
import { GameBoard } from '@/components/game/GameBoard';
import { Card, BOARD_LAYOUT } from '@/types/game';

function createMockGameState(): Card[] {
  const cards: Card[] = [];
  let cardIndex = 0;
  
  BOARD_LAYOUT.forEach((cardsInRow, rowIndex) => {
    for (let col = 0; col < cardsInRow; col++) {
      cards.push({
        id: 'card-' + cardIndex,
        type: 'pathway',
        isFlipped: false,
        position: { row: rowIndex, col: col },
      });
      cardIndex++;
    }
  });
  
  cards[0].isFlipped = true;
  cards[1].isFlipped = true;
  cards[2].isFlipped = true;
  cards[3].isFlipped = true;
  cards[4].isFlipped = true;
  
  return cards;
}

interface Player {
  name: string;
  team: 1 | 2;
  isDeputy: boolean;
}

const PLAYERS: Player[] = [
  { name: 'Player 1 (Team 1)', team: 1, isDeputy: false },
  { name: 'Player 2 (Team 2)', team: 2, isDeputy: false },
  { name: 'Deputy (No Team)', team: 1, isDeputy: true },
];

export default function MultiplayerDemo() {
  const [cards] = useState<Card[]>(createMockGameState);
  const [currentPlayer, setCurrentPlayer] = useState<1 | 2>(1);
  
  const validMoves = useMemo(() => {
    const flipped = cards.filter(function(c) { return c.isFlipped; });
    if (flipped.length === 0) {
      return currentPlayer === 1 
        ? [cards[cards.length - 1].id] 
        : [cards[0].id];
    }
    
    const validIds: string[] = [];
    flipped.forEach(function(card) {
      const row = card.position.row;
      const col = card.position.col;
      
      let checkPositions: Array<{row: number; col: number}>;
      if (currentPlayer === 1) {
        checkPositions = [
          { row: row - 1, col: col - 1 },
          { row: row - 1, col: col }
        ];
      } else {
        checkPositions = [
          { row: row + 1, col: col },
          { row: row + 1, col: col + 1 }
        ];
      }
      
      checkPositions.forEach(function(pos) {
        const adjacent = cards.find(function(c) {
          return c.position.row === pos.row && c.position.col === pos.col && !c.isFlipped;
        });
        if (adjacent && !validIds.includes(adjacent.id)) {
          validIds.push(adjacent.id);
        }
      });
    });
    
    return validIds;
  }, [cards, currentPlayer]);
  
  const handleCardClick = function(cardId: string) {
    console.log('Card clicked:', cardId);
  };
  
  return (
    <div className="min-h-screen bg-background p-4">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="font-title text-2xl text-gold">Multiplayer Demo - 3 Player Perspectives</h1>
        <div className="flex gap-2">
          <button
            onClick={function() { setCurrentPlayer(1); }}
            className={'px-4 py-2 rounded font-western ' + (currentPlayer === 1 ? 'bg-blue-600 text-white' : 'bg-blue-600/30 text-blue-400')}
          >
            Posse 1 Turn
          </button>
          <button
            onClick={function() { setCurrentPlayer(2); }}
            className={'px-4 py-2 rounded font-western ' + (currentPlayer === 2 ? 'bg-red-600 text-white' : 'bg-red-600/30 text-red-400')}
          >
            Posse 2 Turn
          </button>
        </div>
      </div>
      
      <div className="grid grid-cols-3 gap-4 h-[calc(100vh-120px)]">
        {PLAYERS.map(function(player, index) {
          const opponentTeam = player.team === 1 ? 2 : 1;
          const isMyTeamTurn = currentPlayer === player.team;
          const isOpponentTurn = currentPlayer === opponentTeam;
          
          return (
            <div key={index} className="flex flex-col border border-border rounded-lg overflow-hidden">
              <div className={'p-3 text-center font-western ' + (player.isDeputy ? 'bg-gold/30 text-gold' : player.team === 1 ? 'bg-blue-600/30 text-blue-400' : 'bg-red-600/30 text-red-400')}>
                <div className="text-lg">{player.name}</div>
                <div className="text-xs opacity-70">
                  {player.isDeputy ? 'Judges action cards' : isMyTeamTurn ? 'Their team turn' : 'Waiting...'}
                </div>
              </div>
              
              <div className="flex-1 bg-gradient-to-b from-[hsl(25,50%,5%)] via-background to-[hsl(15,60%,8%)] relative overflow-hidden">
                <div className="absolute top-2 right-2 z-10">
                  <div className={'px-2 py-1 rounded-lg text-xs ' + (isOpponentTurn 
                    ? (opponentTeam === 1 ? 'bg-blue-500/30 border border-blue-500/60' : 'bg-red-500/30 border border-red-500/60')
                    : (opponentTeam === 1 ? 'bg-blue-500/10 border border-blue-500/30' : 'bg-red-500/10 border border-red-500/30')
                  )}>
                    <span className={'font-western ' + (opponentTeam === 1 ? 'text-blue-400' : 'text-red-400')}>
                      POSSE {opponentTeam}
                    </span>
                  </div>
                </div>
                <div className="absolute bottom-2 left-2 z-10">
                  <div className={'px-2 py-1 rounded-lg text-xs ' + (isMyTeamTurn 
                    ? (player.team === 1 ? 'bg-blue-500/30 border border-blue-500/60' : 'bg-red-500/30 border border-red-500/60')
                    : (player.team === 1 ? 'bg-blue-500/10 border border-blue-500/30' : 'bg-red-500/10 border border-red-500/30')
                  )}>
                    <span className={'font-western ' + (player.team === 1 ? 'text-blue-400' : 'text-red-400')}>
                      POSSE {player.team}
                    </span>
                  </div>
                </div>
                
                <GameBoard
                  cards={cards}
                  validMoves={isMyTeamTurn ? validMoves : []}
                  currentPlayer={currentPlayer}
                  victoryPathCards={[]}
                  lossPathCards={[]}
                  showingPath={false}
                  isDealing={false}
                  rotateForTeam2={!player.isDeputy && player.team === 2}
                  hideTeamLabels={true}
                  myTeam={player.team}
                  isDeputy={player.isDeputy}
                  onCardClick={handleCardClick}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
