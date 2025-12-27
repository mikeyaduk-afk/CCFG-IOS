import { memo, useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Home, Users, Star } from 'lucide-react';
import { GameBoard } from '../GameBoard';
import { ActionReveal } from '../ActionReveal';
import { WinScreen } from '../WinScreen';
import { GameRoom, GamePlayer } from '@/types/multiplayer';
import { Card, GameState, DeckConfig } from '@/types/game';
import { useSoundEffects } from '@/hooks/useSoundEffects';
import { useGameState } from '@/hooks/useGameState';

interface MultiplayerGameProps {
  room: GameRoom;
  players: GamePlayer[];
  currentPlayerId: string;
  isMyTurn: boolean;
  isDeputy: boolean;
  myTeam: 1 | 2 | null;
  onUpdateGameState: (state: GameState) => void;
  onPassTurn: () => void;
  onLeave: () => void;
  onPlayAgain: () => void;
}

export const MultiplayerGame = memo(function MultiplayerGame({
  room,
  players,
  currentPlayerId,
  isMyTurn,
  isDeputy,
  myTeam,
  onUpdateGameState,
  onPassTurn,
  onLeave,
  onPlayAgain,
}: MultiplayerGameProps) {
  const [isDealing, setIsDealing] = useState(true);
  const [deputyChoice, setDeputyChoice] = useState<{ card: Card; } | null>(null);
  const { playSound, playCardSound, playWinSound } = useSoundEffects();
  
  const gameState = room.game_state as GameState | null;
  const deckConfig = room.deck_config as DeckConfig;
  
  // Local game state for this player's actions
  const { gameState: localGameState, flipCard, claimAction, resetGame } = useGameState(deckConfig, room.game_mode);

  // Find current active player's name
  const activePlayer = players.find(p => p.player_id === room.current_player_id);
  const activeTeam = gameState?.currentPlayer;

  useEffect(() => {
    const timer = setTimeout(() => setIsDealing(false), 1200);
    return () => clearTimeout(timer);
  }, []);

  // Play victory sound when game ends
  useEffect(() => {
    if (gameState?.showingVictoryPath) {
      playWinSound(gameState.winner!);
    }
  }, [gameState?.showingVictoryPath, playWinSound, gameState?.winner]);

  // Play loss sound
  useEffect(() => {
    if (gameState?.showingLossPath) {
      playSound('losepath');
    }
  }, [gameState?.showingLossPath, playSound]);

  const handleFlipCard = useCallback((cardId: string) => {
    if (!isMyTurn || !gameState) return;
    
    const card = gameState.cards.find(c => c.id === cardId);
    if (card && !card.isFlipped && gameState.validMoves.includes(cardId)) {
      // Play sound
      setTimeout(() => {
        playCardSound(card.type);
      }, 200);
      
      // Update local state and sync to server
      flipCard(cardId);
      // The useGameState will update and we sync that to server
    }
  }, [isMyTurn, gameState, flipCard, playCardSound]);

  // Sync local state changes to server
  useEffect(() => {
    if (isMyTurn && localGameState) {
      onUpdateGameState(localGameState);
    }
  }, [localGameState, isMyTurn, onUpdateGameState]);

  const handleDeputyChoice = (team: 1 | 2) => {
    playSound('claimgold');
    claimAction(team);
    setDeputyChoice(null);
  };

  const handleActionClaim = (team: 1 | 2) => {
    if (isDeputy) {
      // Deputy is judging
      handleDeputyChoice(team);
    } else {
      // Regular player claiming
      claimAction(team);
    }
  };

  if (!gameState) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[hsl(25,50%,5%)] via-background to-[hsl(15,60%,8%)] flex items-center justify-center">
        <p className="font-western text-gold text-xl animate-pulse">Loading game...</p>
      </div>
    );
  }

  return (
    <div className="h-screen bg-gradient-to-b from-[hsl(25,50%,5%)] via-background to-[hsl(15,60%,8%)] flex flex-col overflow-hidden relative animate-[fade-in_0.4s_ease-out]">
      {/* Sunset glow overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-[hsl(5,70%,12%,0.2)] via-transparent to-[hsl(35,70%,15%,0.15)] pointer-events-none" />
      
      {/* Top Bar */}
      <div className="flex items-center justify-between p-2 shrink-0 relative z-20 bg-gradient-to-b from-card/80 to-transparent">
        <Button
          variant="ghost"
          size="sm"
          onClick={onLeave}
          className="text-sand/70 hover:text-gold font-western"
        >
          <Home className="w-4 h-4 mr-1" />
          Menu
        </Button>
        
        {/* Current turn indicator */}
        <div className={`flex items-center gap-2 px-3 py-1 rounded-lg border ${
          isMyTurn 
            ? 'bg-primary/20 border-primary/50 animate-pulse' 
            : 'bg-card/50 border-border'
        }`}>
          {isDeputy ? (
            <>
              <Star className="w-4 h-4 text-gold" />
              <span className="font-western text-gold text-sm">Deputy</span>
            </>
          ) : (
            <>
              <Users className="w-4 h-4 text-sand/70" />
              <span className={`font-western text-sm ${isMyTurn ? 'text-primary' : 'text-sand/70'}`}>
                {isMyTurn ? 'YOUR TURN!' : `${activePlayer?.player_name || 'Unknown'}'s turn`}
              </span>
            </>
          )}
        </div>

        {/* Team indicator */}
        {myTeam && (
          <div className={`px-3 py-1 rounded-lg ${
            myTeam === 1 ? 'bg-blue-500/20 border border-blue-500/50' : 'bg-red-500/20 border border-red-500/50'
          }`}>
            <span className={`font-western text-xs ${myTeam === 1 ? 'text-blue-400' : 'text-red-400'}`}>
              Team {myTeam}
            </span>
          </div>
        )}
      </div>

      {/* Team indicators on sides */}
      <div className="absolute left-2 top-1/2 -translate-y-1/2 z-10">
        <div className={`writing-mode-vertical-rl rotate-180 px-2 py-4 rounded-lg ${
          activeTeam === 1 ? 'bg-blue-500/30 border-2 border-blue-500/60' : 'bg-blue-500/10 border border-blue-500/30'
        }`}>
          <span className="font-western text-blue-400 text-xs">TEAM 1</span>
        </div>
      </div>
      <div className="absolute right-2 top-1/2 -translate-y-1/2 z-10">
        <div className={`writing-mode-vertical-lr px-2 py-4 rounded-lg ${
          activeTeam === 2 ? 'bg-red-500/30 border-2 border-red-500/60' : 'bg-red-500/10 border border-red-500/30'
        }`}>
          <span className="font-western text-red-400 text-xs">TEAM 2</span>
        </div>
      </div>

      {/* Game Board */}
      <div className="flex-1 overflow-hidden px-8">
        <GameBoard
          cards={gameState.cards}
          validMoves={isMyTurn ? gameState.validMoves : []}
          currentPlayer={gameState.currentPlayer}
          victoryPathCards={gameState.victoryPathCards}
          lossPathCards={gameState.lossPathCards}
          showingPath={gameState.showingVictoryPath || gameState.showingLossPath}
          isDealing={isDealing}
          onCardClick={handleFlipCard}
        />
      </div>

      {/* Not your turn overlay */}
      {!isMyTurn && !isDeputy && !gameState.revealedActionCard && !gameState.gameOver && (
        <div className="absolute inset-0 bg-black/20 z-30 flex items-center justify-center pointer-events-none">
          <div className="bg-card/90 border border-border rounded-lg px-6 py-3">
            <p className="font-western text-sand text-lg">
              Waiting for {activePlayer?.player_name || 'opponent'}...
            </p>
          </div>
        </div>
      )}

      {/* Deputy overlay for action cards */}
      {isDeputy && gameState.revealedActionCard && (
        <div className="absolute inset-0 bg-black/60 z-40 flex items-center justify-center p-4">
          <div className="bg-card border-2 border-gold rounded-lg p-6 max-w-sm w-full text-center">
            <Star className="w-12 h-12 text-gold mx-auto mb-4" />
            <h2 className="font-title text-2xl text-gold mb-2">DEPUTY'S CALL!</h2>
            <p className="font-western text-sand/80 mb-6">
              Who reacted fastest to the action card?
            </p>
            <div className="flex gap-4">
              <Button
                onClick={() => handleDeputyChoice(1)}
                className="flex-1 py-4 font-western text-lg bg-blue-600 hover:bg-blue-700"
              >
                Team 1
              </Button>
              <Button
                onClick={() => handleDeputyChoice(2)}
                className="flex-1 py-4 font-western text-lg bg-red-600 hover:bg-red-700"
              >
                Team 2
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Action Card Reveal (for non-deputy players) */}
      {gameState.revealedActionCard && !isDeputy && (
        <ActionReveal
          card={gameState.revealedActionCard}
          currentPlayer={gameState.currentPlayer}
          onPlayerClaim={handleActionClaim}
          isGameWinningCard={
            gameState.revealedActionCard.position.row === (gameState.currentPlayer === 1 ? 0 : 6)
          }
        />
      )}

      {/* Win Screen */}
      {gameState.gameOver && gameState.winner && (
        <WinScreen
          winner={gameState.winner}
          onPlayAgain={onPlayAgain}
          onNewGame={onLeave}
        />
      )}

      <style>{`
        .writing-mode-vertical-rl {
          writing-mode: vertical-rl;
        }
        .writing-mode-vertical-lr {
          writing-mode: vertical-lr;
        }
      `}</style>
    </div>
  );
});
