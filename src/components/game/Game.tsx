import { useState, useEffect } from 'react';
import { DeckConfig as DeckConfigType, DEFAULT_DECK_CONFIG, GameMode } from '@/types/game';
import { useGameState } from '@/hooks/useGameState';
import { TitleScreen } from './TitleScreen';
import { RulesScreen } from './RulesScreen';
import { DeckConfig } from './DeckConfig';
import { GameBoard } from './GameBoard';
import { ActionReveal } from './ActionReveal';
import { WinScreen } from './WinScreen';
import { Button } from '@/components/ui/button';
import { HelpCircle, Settings } from 'lucide-react';
import sandTexture from '@/assets/sand-texture.jpg';

type GamePhase = 'title' | 'rules' | 'config' | 'playing' | 'rulesFromGame';

export function Game() {
  const [phase, setPhase] = useState<GamePhase>('title');
  const [deckConfig, setDeckConfig] = useState<DeckConfigType>(DEFAULT_DECK_CONFIG);
  const [gameMode, setGameMode] = useState<GameMode>('classic');
  const [isDealing, setIsDealing] = useState(false);
  const { gameState, flipCard, claimAction, resetGame, remainingSheriffs } = useGameState(deckConfig, gameMode);

  const handleStartGame = (config: DeckConfigType, mode: GameMode) => {
    setDeckConfig(config);
    setGameMode(mode);
    setIsDealing(true);
    setPhase('playing');
  };

  // Handle dealing animation completion
  useEffect(() => {
    if (isDealing) {
      const timer = setTimeout(() => {
        setIsDealing(false);
      }, 1200); // Total dealing animation time
      return () => clearTimeout(timer);
    }
  }, [isDealing]);

  const handlePlayAgain = () => {
    // Loser goes first on rematch - opposite of who won
    const loser = gameState.winner === 1 ? 2 : 1;
    setIsDealing(true);
    resetGame(loser);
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

  if (phase === 'rulesFromGame') {
    return (
      <RulesScreen
        onBack={() => setPhase('playing')}
        onPlay={() => setPhase('playing')}
      />
    );
  }

  if (phase === 'config') {
    return <DeckConfig onStartGame={handleStartGame} />;
  }

  return (
    <div 
      className="h-screen flex flex-col overflow-hidden relative"
      style={{ 
        backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.35), rgba(0, 0, 0, 0.35)), url(${sandTexture})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between p-2 shrink-0 bg-background/90 backdrop-blur-sm border-b border-border/50">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setPhase('rulesFromGame')}
          className="text-foreground hover:text-foreground"
        >
          <HelpCircle className="w-4 h-4 mr-1" />
          Rules
        </Button>
        
        {/* Sheriff Tracker for Law mode */}
        {gameMode === 'law' && (
          <div className="flex items-center gap-2 px-3 py-1 bg-card rounded-lg border border-border">
            <span className="text-xs text-muted-foreground">Sheriffs Left:</span>
            <span className="font-western text-gold text-lg">{remainingSheriffs}</span>
          </div>
        )}
        
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            resetGame();
            setPhase('config');
          }}
          className="text-foreground hover:text-foreground"
        >
          <Settings className="w-4 h-4 mr-1" />
          Edit Cards
        </Button>
      </div>

      {/* Game Board */}
      <div className="flex-1 overflow-hidden">
        <GameBoard
          cards={gameState.cards}
          validMoves={gameState.validMoves}
          currentPlayer={gameState.currentPlayer}
          victoryPathCards={gameState.victoryPathCards}
          lossPathCards={gameState.lossPathCards}
          showingPath={gameState.showingVictoryPath || gameState.showingLossPath}
          isDealing={isDealing}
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
