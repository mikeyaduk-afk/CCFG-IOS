import { useState, useEffect } from 'react';
import { DeckConfig as DeckConfigType, DEFAULT_DECK_CONFIG, GameMode, AudioSettings, DEFAULT_AUDIO_SETTINGS } from '@/types/game';
import { useGameState } from '@/hooks/useGameState';
import { useImagePreloader } from '@/hooks/useImagePreloader';
import { useSoundEffects } from '@/hooks/useSoundEffects';
import { TitleScreen } from './TitleScreen';
import { RulesScreen } from './RulesScreen';
import { DeckConfig } from './DeckConfig';
import { GameBoard } from './GameBoard';
import { ActionReveal } from './ActionReveal';
import { WinScreen } from './WinScreen';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Slider } from '@/components/ui/slider';
import { HelpCircle, Settings, Home, ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';

type GamePhase = 'title' | 'rules' | 'config' | 'configFromGame' | 'playing' | 'rulesFromGame';

// Hook to calculate auto board scale based on viewport
function useAutoScale() {
  const [autoScale, setAutoScale] = useState(1);

  useEffect(() => {
    const calculateScale = () => {
      const vh = window.innerHeight;
      const vw = window.innerWidth;
      
      const baseCardHeight = 158;
      const baseCardWidth = 115;
      const baseGap = 16;
      
      const boardHeight = (baseCardHeight * 7) + (baseGap * 6) + 100;
      const boardWidth = (baseCardWidth * 4) + (baseGap * 3) + 40;
      
      const availableHeight = vh - 80;
      const availableWidth = vw - 32;
      
      const scaleH = availableHeight / boardHeight;
      const scaleW = availableWidth / boardWidth;
      
      const newScale = Math.min(scaleH, scaleW, 1.2);
      setAutoScale(Math.max(0.4, newScale));
    };

    calculateScale();
    window.addEventListener('resize', calculateScale);
    return () => window.removeEventListener('resize', calculateScale);
  }, []);

  return autoScale;
}

export function Game() {
  const [phase, setPhase] = useState<GamePhase>('title');
  const [deckConfig, setDeckConfig] = useState<DeckConfigType>(DEFAULT_DECK_CONFIG);
  const [gameMode, setGameMode] = useState<GameMode>('classic');
  const [audioSettings, setAudioSettings] = useState<AudioSettings>(DEFAULT_AUDIO_SETTINGS);
  const [isDealing, setIsDealing] = useState(false);
  const [showZoomDialog, setShowZoomDialog] = useState(false);
  const [zoomLevel, setZoomLevel] = useState<number | null>(null);
  const autoScale = useAutoScale();
  
  // Use manual zoom if set, otherwise auto
  const currentZoom = zoomLevel ?? autoScale;
  
  const { gameState, flipCard, claimAction, resetGame, remainingSheriffs } = useGameState(deckConfig, gameMode);
  const { imagesLoaded, loadProgress } = useImagePreloader();
  const { playSound, playCardSound, playWinSound } = useSoundEffects(audioSettings);

  // Wrapper for flipCard that plays sounds - immediate playback, no delay
  const handleFlipCard = (cardId: string) => {
    const card = gameState.cards.find(c => c.id === cardId);
    if (card && !card.isFlipped && gameState.validMoves.includes(cardId)) {
      // Check if this is the winning pathway card (final row for current player)
      const isWinningPathway = card.type === 'pathway' && 
        card.position.row === (gameState.currentPlayer === 1 ? 0 : 6);
      
      // Play sound immediately - skip pathway sound if it's the winning card
      if (!isWinningPathway) {
        playCardSound(card.type);
      }
    }
    flipCard(cardId);
  };

  const handleEditCardsClick = () => {
    playSound('menu');
    setPhase('configFromGame');
  };

  const handleRulesClick = () => {
    playSound('rules');
    setPhase('rulesFromGame');
  };

  // Handle dealing animation completion - must be before any conditional returns
  useEffect(() => {
    if (isDealing) {
      const timer = setTimeout(() => {
        setIsDealing(false);
      }, 1200);
      return () => clearTimeout(timer);
    }
  }, [isDealing]);

  // Play sound when victory path is shown
  useEffect(() => {
    if (gameState.showingVictoryPath) {
      playWinSound(gameState.winner!);
    }
  }, [gameState.showingVictoryPath, playWinSound, gameState.winner]);

  // Play sound when loss path is shown
  useEffect(() => {
    if (gameState.showingLossPath) {
      playSound('losepath');
    }
  }, [gameState.showingLossPath, playSound]);

  // Only show resume button when coming from game screen (configFromGame phase)
  const showResumeButton = phase === 'configFromGame' && !gameState.gameOver;

  // Show loading screen while images preload
  if (!imagesLoaded) {
    return (
      <div className="h-screen bg-gradient-to-b from-[hsl(25,50%,5%)] via-background to-[hsl(15,60%,8%)] flex flex-col items-center justify-center">
        <div className="text-center">
          <h1 className="font-western text-4xl text-gold mb-8 animate-pulse">LOADING...</h1>
          <div className="w-64 h-3 bg-card rounded-full border border-border overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-amber-600 to-gold transition-all duration-200 ease-out"
              style={{ width: `${loadProgress}%` }}
            />
          </div>
          <p className="text-sand/60 mt-4 font-western text-sm">{loadProgress}%</p>
        </div>
      </div>
    );
  }

  const handleStartGame = (config: DeckConfigType, mode: GameMode, newAudioSettings: AudioSettings) => {
    setDeckConfig(config);
    setGameMode(mode);
    setAudioSettings(newAudioSettings);
    setIsDealing(true);
    resetGame();
    setPhase('playing');
  };

  const handleResumeGame = () => {
    setPhase('playing');
  };

  const handlePlayAgain = () => {
    playSound('startgame');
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
        isFromGame
      />
    );
  }

  if (phase === 'config' || phase === 'configFromGame') {
    return (
      <DeckConfig 
        onStartGame={handleStartGame} 
        onResumeGame={handleResumeGame}
        onBack={phase === 'config' ? () => setPhase('title') : undefined}
        hasActiveGame={showResumeButton}
        initialAudioSettings={audioSettings}
        initialMode={gameMode}
        initialConfig={deckConfig}
      />
    );
  }

  return (
    <div className="h-screen bg-gradient-to-b from-[hsl(25,50%,5%)] via-background to-[hsl(15,60%,8%)] flex flex-col overflow-hidden relative animate-[fade-in_0.4s_ease-out]">
      {/* Sunset glow overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-[hsl(5,70%,12%,0.2)] via-transparent to-[hsl(35,70%,15%,0.15)] pointer-events-none" />
      
      {/* Top Bar */}
      <div className="flex items-center justify-between p-2 shrink-0 relative z-20 bg-gradient-to-b from-card/80 to-transparent">
        <div className="flex gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleGoToTitle}
            className="text-sand/70 hover:text-gold font-western"
          >
            <Home className="w-4 h-4 mr-1" />
            Menu
          </Button>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowZoomDialog(true)}
            className="text-sand/70 hover:text-gold font-western"
          >
            <ZoomIn className="w-4 h-4 mr-1" />
            Zoom
          </Button>
        </div>
        
        {/* Sheriff Tracker for Law mode */}
        {gameMode === 'law' && (
          <div className="flex items-center gap-2 px-3 py-1 bg-card rounded-lg border border-border">
            <span className="text-xs text-muted-foreground">Sheriffs Left:</span>
            <span className="font-western text-gold text-lg">{remainingSheriffs}</span>
          </div>
        )}

        <div className="flex gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleRulesClick}
            className="text-sand/70 hover:text-gold font-western"
          >
            <HelpCircle className="w-4 h-4 mr-1" />
            Rules
          </Button>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={handleEditCardsClick}
            className="text-sand/70 hover:text-gold font-western"
          >
            <Settings className="w-4 h-4 mr-1" />
            Edit
          </Button>
        </div>
      </div>

      {/* Zoom Dialog */}
      <Dialog open={showZoomDialog} onOpenChange={setShowZoomDialog}>
        <DialogContent className="sm:max-w-md bg-card/95 backdrop-blur-sm border-border" overlayClassName="bg-black/20">
          <DialogHeader>
            <DialogTitle className="font-western text-gold text-xl">Adjust Board Size</DialogTitle>
          </DialogHeader>
          <div className="space-y-6 py-4">
            <div className="flex items-center gap-4">
              <ZoomOut className="w-5 h-5 text-muted-foreground shrink-0" />
              <Slider
                value={[currentZoom]}
                onValueChange={([v]) => setZoomLevel(v)}
                min={0.3}
                max={1.5}
                step={0.01}
                className="flex-1"
              />
              <ZoomIn className="w-5 h-5 text-muted-foreground shrink-0" />
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">
                Current: {Math.round(currentZoom * 100)}%
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setZoomLevel(null)}
                disabled={zoomLevel === null}
                className="text-gold hover:text-gold/80"
              >
                <RotateCcw className="w-4 h-4 mr-1" />
                Reset to Auto
              </Button>
            </div>
            <Button 
              onClick={() => setShowZoomDialog(false)}
              className="w-full bg-gold hover:bg-gold/90 text-background font-western"
            >
              OK
            </Button>
          </div>
        </DialogContent>
      </Dialog>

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
          zoomLevel={currentZoom}
          onCardClick={handleFlipCard}
        />
      </div>

      {/* Action Card Reveal */}
      {gameState.revealedActionCard && (
        <ActionReveal
          card={gameState.revealedActionCard}
          currentPlayer={gameState.currentPlayer}
          onPlayerClaim={claimAction}
          isGameWinningCard={
            gameState.revealedActionCard.position.row === (gameState.currentPlayer === 1 ? 0 : 6)
          }
        />
      )}

      {/* Win Screen */}
      {gameState.gameOver && gameState.winner && (
        <WinScreen
          winner={gameState.winner}
          onPlayAgain={handlePlayAgain}
          onNewGame={handleGoToTitle}
          cards={gameState.cards}
          victoryPathCards={gameState.victoryPathCards}
        />
      )}
    </div>
  );
}
