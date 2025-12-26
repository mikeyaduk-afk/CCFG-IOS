import { useState } from 'react';
import { DeckConfig as DeckConfigType, DEFAULT_DECK_CONFIG } from '@/types/game';
import { useGameState } from '@/hooks/useGameState';
import { TitleScreen } from './TitleScreen';
import { RulesScreen } from './RulesScreen';
import { DeckConfig } from './DeckConfig';
import { GameBoard } from './GameBoard';
import { ActionReveal } from './ActionReveal';
import { WinScreen } from './WinScreen';
import { Button } from '@/components/ui/button';
import { Settings } from 'lucide-react';

type GamePhase = 'title' | 'rules' | 'config' | 'playing';

export function Game() {
  const [phase, setPhase] = useState<GamePhase>('title');
  const [deckConfig, setDeckConfig] = useState<DeckConfigType>(DEFAULT_DECK_CONFIG);
  const { gameState, flipCard, claimAction, resetGame } = useGameState(deckConfig);

  const handleStartGame = (config: DeckConfigType) => {
    setDeckConfig(config);
    setPhase('playing');
  };

  const handlePlayAgain = () => {
    resetGame();
  };

  const handleGoToTitle = () => {
    resetGame();
    setPhase('title');
  };

  if (phase === 'title') {
    return (
      <TitleScreen
        onPlay={() => setPhase('config')}
        onRules={() => setPhase('rules')}
      />
    );
  }

  if (phase === 'rules') {
    return (
      <RulesScreen
        onBack={handleGoToTitle}
        onPlay={() => setPhase('config')}
      />
    );
  }

  if (phase === 'config') {
    return <DeckConfig onStartGame={handleStartGame} />;
  }

  return (
    <div className="h-screen bg-background flex flex-col overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between p-2 border-b border-border shrink-0">
        <Button
          variant="ghost"
          size="icon"
          onClick={handleGoToTitle}
          className="text-muted-foreground hover:text-foreground h-8 w-8"
        >
          <Settings className="w-4 h-4" />
        </Button>
        <h1 className="font-western text-sm text-gold">Cardy Cardy Flip</h1>
        <div className="w-8" />
      </div>

      {/* Game Board */}
      <div className="flex-1 overflow-hidden">
        <GameBoard
          cards={gameState.cards}
          validMoves={gameState.validMoves}
          currentPlayer={gameState.currentPlayer}
          onCardClick={flipCard}
        />
      </div>

      {/* Action Card Reveal */}
      {gameState.revealedActionCard && (
        <ActionReveal
          card={gameState.revealedActionCard}
          currentPlayer={gameState.currentPlayer}
          onPlayerClaim={claimAction}
        />
      )}

      {/* Win Screen */}
      {gameState.gameOver && gameState.winner && (
        <WinScreen
          winner={gameState.winner}
          onPlayAgain={handlePlayAgain}
          onNewGame={handleGoToTitle}
        />
      )}
    </div>
  );
}
