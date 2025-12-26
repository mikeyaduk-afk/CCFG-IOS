import { useState } from 'react';
import { DeckConfig as DeckConfigType, DEFAULT_DECK_CONFIG } from '@/types/game';
import { useGameState } from '@/hooks/useGameState';
import { TitleScreen } from './TitleScreen';
import { RulesScreen } from './RulesScreen';
import { DeckConfig } from './DeckConfig';
import { GameBoard } from './GameBoard';
import { ActionReveal } from './ActionReveal';
import { RoundWinScreen } from './RoundWinScreen';
import { WinScreen } from './WinScreen';
import { Button } from '@/components/ui/button';
import { Settings } from 'lucide-react';

type GamePhase = 'title' | 'rules' | 'config' | 'playing';

export function Game() {
  const [phase, setPhase] = useState<GamePhase>('title');
  const [deckConfig, setDeckConfig] = useState<DeckConfigType>(DEFAULT_DECK_CONFIG);
  const { gameState, flipCard, claimAction, continueAfterRound, resetGame } = useGameState(deckConfig);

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
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-3 border-b border-border">
        <Button
          variant="ghost"
          size="icon"
          onClick={handleGoToTitle}
          className="text-muted-foreground hover:text-foreground"
        >
          <Settings className="w-5 h-5" />
        </Button>
        <h1 className="font-western text-lg text-gold">Cardy Cardy Flip</h1>
        <div className="w-10" />
      </div>

      {/* Game Board */}
      <div className="flex-1 overflow-hidden">
        <GameBoard
          cards={gameState.cards}
          validMoves={gameState.validMoves}
          currentPlayer={gameState.currentPlayer}
          scores={gameState.scores}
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

      {/* Round Win Screen (not game over yet) */}
      {gameState.roundWinner && !gameState.gameOver && (
        <RoundWinScreen
          winner={gameState.roundWinner}
          scores={gameState.scores}
          onContinue={continueAfterRound}
        />
      )}

      {/* Final Win Screen */}
      {gameState.gameOver && gameState.winner && (
        <WinScreen
          winner={gameState.winner}
          scores={gameState.scores}
          onPlayAgain={handlePlayAgain}
          onNewGame={handleGoToTitle}
        />
      )}
    </div>
  );
}
