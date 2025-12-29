import { useState, useEffect, useRef, useCallback } from 'react';
import { DeckConfig as DeckConfigType, DEFAULT_DECK_CONFIG, GameMode, AudioSettings, DEFAULT_AUDIO_SETTINGS, SeriesState, INITIAL_SERIES_STATE } from '@/types/game';
import { useGameState } from '@/hooks/useGameState';
import { useImagePreloader } from '@/hooks/useImagePreloader';
import { useSoundEffects } from '@/hooks/useSoundEffects';
import { TitleScreen } from './TitleScreen';
import { RulesScreen } from './RulesScreen';
import { DeckConfig } from './DeckConfig';
import { GameBoard } from './GameBoard';
import { ActionReveal } from './ActionReveal';
import { WinScreen } from './WinScreen';
import { Tumbleweed } from './Tumbleweed';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Slider } from '@/components/ui/slider';
import { HelpCircle, Settings, Home, ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';

type GamePhase = 'title' | 'rules' | 'config' | 'configFromGame' | 'playing' | 'rulesFromGame' | 'configForSeries';

// Fixed auto scale for game screen
function useAutoScale() {
  return 0.75; // 75% for game screen
}

// Tumbleweed idle timer - 20 seconds
const TUMBLEWEED_IDLE_TIMEOUT = 20000;

export function Game() {
  const [phase, setPhase] = useState<GamePhase>('title');
  const [deckConfig, setDeckConfig] = useState<DeckConfigType>(DEFAULT_DECK_CONFIG);
  const [gameMode, setGameMode] = useState<GameMode>('classic');
  const [audioSettings, setAudioSettings] = useState<AudioSettings>(DEFAULT_AUDIO_SETTINGS);
  const [isDealing, setIsDealing] = useState(false);
  const [showZoomDialog, setShowZoomDialog] = useState(false);
  const [zoomLevel, setZoomLevel] = useState<number | null>(null);
  const [seriesState, setSeriesState] = useState<SeriesState>(INITIAL_SERIES_STATE);
  const hasCountedCurrentGameOverRef = useRef(false);
  const autoScale = useAutoScale();
  
  // Tumbleweed state
  const [tumbleweedTrigger, setTumbleweedTrigger] = useState(false);
  const [hasFirstCardFlipped, setHasFirstCardFlipped] = useState(false);
  const tumbleweedTimerRef = useRef<number | null>(null);
  
  // Use manual zoom if set, otherwise auto
  const currentZoom = zoomLevel ?? autoScale;
  
  const { gameState, flipCard, claimAction, resetGame, remainingSheriffs } = useGameState(deckConfig, gameMode);
  const { imagesLoaded, loadProgress } = useImagePreloader();
  const { playSound, playCardSound, playWinSound } = useSoundEffects(audioSettings);

  // Reset tumbleweed timer - only called when we want to start/restart the idle timer
  const resetTumbleweedTimer = useCallback(() => {
    // Always clear existing timer first
    if (tumbleweedTimerRef.current) {
      clearTimeout(tumbleweedTimerRef.current);
      tumbleweedTimerRef.current = null;
    }
    setTumbleweedTrigger(false);
    
    // Only start timer if ALL conditions are met:
    // 1. At least one card has been flipped
    // 2. We're in playing phase
    // 3. No action/sheriff popup is showing
    // 4. Game is not over
    // 5. Not showing victory/loss path
    const canStartTimer = 
      hasFirstCardFlipped && 
      phase === 'playing' && 
      !gameState.revealedActionCard && 
      !gameState.gameOver &&
      !gameState.showingVictoryPath &&
      !gameState.showingLossPath;
    
    if (canStartTimer) {
      tumbleweedTimerRef.current = window.setTimeout(() => {
        setTumbleweedTrigger(true);
      }, TUMBLEWEED_IDLE_TIMEOUT);
    }
  }, [hasFirstCardFlipped, phase, gameState.revealedActionCard, gameState.gameOver, gameState.showingVictoryPath, gameState.showingLossPath]);

  // Stop tumbleweed timer when action/sheriff popup appears or game ends
  useEffect(() => {
    if (gameState.revealedActionCard || gameState.gameOver || gameState.showingVictoryPath || gameState.showingLossPath) {
      if (tumbleweedTimerRef.current) {
        clearTimeout(tumbleweedTimerRef.current);
        tumbleweedTimerRef.current = null;
      }
      setTumbleweedTrigger(false);
    }
  }, [gameState.revealedActionCard, gameState.gameOver, gameState.showingVictoryPath, gameState.showingLossPath]);

  // Reset timer when action card is dismissed (only if we had an action card before)
  const prevRevealedActionCard = useRef(gameState.revealedActionCard);
  useEffect(() => {
    // Only reset timer if we're transitioning FROM having an action card TO not having one
    if (prevRevealedActionCard.current && !gameState.revealedActionCard && hasFirstCardFlipped && phase === 'playing' && !gameState.gameOver) {
      resetTumbleweedTimer();
    }
    prevRevealedActionCard.current = gameState.revealedActionCard;
  }, [gameState.revealedActionCard, hasFirstCardFlipped, phase, gameState.gameOver, resetTumbleweedTimer]);

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (tumbleweedTimerRef.current) {
        clearTimeout(tumbleweedTimerRef.current);
      }
    };
  }, []);

  // Reset first card flipped state when game resets
  useEffect(() => {
    if (gameState.isResetting) {
      setHasFirstCardFlipped(false);
      setTumbleweedTrigger(false);
      if (tumbleweedTimerRef.current) {
        clearTimeout(tumbleweedTimerRef.current);
        tumbleweedTimerRef.current = null;
      }
    }
  }, [gameState.isResetting]);

  // Handle tumbleweed animation complete
  const handleTumbleweedComplete = useCallback(() => {
    setTumbleweedTrigger(false);
    // Restart the timer for the next tumbleweed
    resetTumbleweedTimer();
  }, [resetTumbleweedTimer]);

  // Wrapper for flipCard that plays sounds - immediate playback, no delay
  const handleFlipCard = useCallback((cardId: string) => {
    const card = gameState.cards.find(c => c.id === cardId);
    if (card && !card.isFlipped && gameState.validMoves.includes(cardId)) {
      const isActionCard = card.type !== 'pathway';
      
      // Mark first card as flipped - this enables tumbleweed timer
      // We need to start the timer AFTER setting this state
      const wasFirstFlip = !hasFirstCardFlipped;
      if (wasFirstFlip) {
        setHasFirstCardFlipped(true);
      }
      
      // Only reset tumbleweed timer for non-action cards
      // Action cards will hide the tumbleweed via forceHide prop and use audio fade
      // Trail cards: tumbleweed keeps rolling, just reset the idle timer
      if (!isActionCard) {
        // For first flip, we need to manually start the timer since state hasn't updated yet
        if (wasFirstFlip) {
          // Clear any existing timer and start fresh
          if (tumbleweedTimerRef.current) {
            clearTimeout(tumbleweedTimerRef.current);
          }
          tumbleweedTimerRef.current = window.setTimeout(() => {
            setTumbleweedTrigger(true);
          }, TUMBLEWEED_IDLE_TIMEOUT);
        } else {
          resetTumbleweedTimer();
        }
      }
      // For action cards, don't reset timer - the forceHide will handle hiding tumbleweed
      
      // Check if this is the winning pathway card (final row for current player)
      const isWinningPathway = card.type === 'pathway' && 
        card.position.row === (gameState.currentPlayer === 1 ? 0 : 6);
      
      // Play sound immediately - skip pathway sound if it's the winning card
      if (!isWinningPathway) {
        playCardSound(card.type);
      }
    }
    flipCard(cardId);
  }, [gameState.cards, gameState.validMoves, gameState.currentPlayer, hasFirstCardFlipped, flipCard, playCardSound, resetTumbleweedTimer]);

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
    if (gameState.showingVictoryPath && gameState.winner) {
      // Check if this win makes them the series champion (2nd win in best of 3)
      const isSeriesChampion = seriesState.enabled && (
        (gameState.winner === 1 && seriesState.scores.posse1 === 1) ||
        (gameState.winner === 2 && seriesState.scores.posse2 === 1)
      );
      playWinSound(gameState.winner, isSeriesChampion);
    }
  }, [gameState.showingVictoryPath, playWinSound, gameState.winner, seriesState.enabled, seriesState.scores.posse1, seriesState.scores.posse2]);

  // Play sound when loss path is shown
  useEffect(() => {
    if (gameState.showingLossPath) {
      playSound('losepath');
    }
  }, [gameState.showingLossPath, playSound]);

  // Reset the per-game "counted" guard when a new game starts
  useEffect(() => {
    if (!gameState.gameOver) {
      hasCountedCurrentGameOverRef.current = false;
    }
  }, [gameState.gameOver]);

  // Update series state when a game ends (only once per game over)
  useEffect(() => {
    if (gameState.gameOver && gameState.winner && seriesState.enabled && !seriesState.isComplete) {
      if (hasCountedCurrentGameOverRef.current) return;
      hasCountedCurrentGameOverRef.current = true;

      const newScores = {
        posse1: seriesState.scores.posse1 + (gameState.winner === 1 ? 1 : 0),
        posse2: seriesState.scores.posse2 + (gameState.winner === 2 ? 1 : 0),
      };

      const seriesWinner = newScores.posse1 >= 2 ? 1 : newScores.posse2 >= 2 ? 2 : null;

      setSeriesState(prev => ({
        ...prev,
        scores: newScores,
        isComplete: seriesWinner !== null,
        seriesWinner,
      }));
    }
  }, [gameState.gameOver, gameState.winner, seriesState.enabled, seriesState.isComplete, seriesState.scores.posse1, seriesState.scores.posse2]);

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

  const handleStartGame = (config: DeckConfigType, mode: GameMode, newAudioSettings: AudioSettings, bestOf3: boolean) => {
    setDeckConfig(config);
    setGameMode(mode);
    setAudioSettings(newAudioSettings);
    setIsDealing(true);
    
    // Initialize series state
    if (bestOf3) {
      setSeriesState({
        enabled: true,
        scores: { posse1: 0, posse2: 0 },
        currentGame: 1,
        lastCountedGame: 0,
        isComplete: false,
        seriesWinner: null,
      });
    } else {
      setSeriesState(INITIAL_SERIES_STATE);
    }
    
    // Pass the config directly to resetGame to avoid stale closure issue
    resetGame(1, config);
    setPhase('playing');
  };

  const handleResumeGame = (newAudioSettings: AudioSettings, bestOf3: boolean) => {
    setAudioSettings(newAudioSettings);
    
    // If enabling best of 3 mid-game, update series state
    if (bestOf3 && !seriesState.enabled) {
      setSeriesState({
        enabled: true,
        scores: { posse1: 0, posse2: 0 },
        currentGame: 1,
        lastCountedGame: 0,
        isComplete: false,
        seriesWinner: null,
      });
    }
    
    setPhase('playing');
  };

  const handlePlayAgain = () => {
    // After a completed series, go to config menu for a fresh start
    if (seriesState.isComplete) {
      playSound('menu');
      setSeriesState(INITIAL_SERIES_STATE);
      setPhase('config');
      return;
    }
    
    // For single games, restart with same deck
    playSound('startgame');
    setSeriesState(INITIAL_SERIES_STATE);
    const loser = gameState.winner === 1 ? 2 : 1;
    setIsDealing(true);
    resetGame(loser);
  };

  const handleContinueSameDeck = () => {
    playSound('startgame');
    // Continue series with same deck
    setSeriesState(prev => ({
      ...prev,
      currentGame: prev.currentGame + 1,
    }));
    // Loser goes first
    const loser = gameState.winner === 1 ? 2 : 1;
    setIsDealing(true);
    resetGame(loser);
  };

  const handleContinueNewDeck = () => {
    playSound('menu');
    // Update game number for the series
    setSeriesState(prev => ({
      ...prev,
      currentGame: prev.currentGame + 1,
    }));
    // Go to config screen for new deck selection
    setPhase('configForSeries');
  };

  const handleContinueSeriesNewDeck = (config: DeckConfigType, mode: GameMode, newAudioSettings: AudioSettings) => {
    setDeckConfig(config);
    setGameMode(mode);
    setAudioSettings(newAudioSettings);
    setIsDealing(true);
    // Loser of last game goes first
    const loser = gameState.winner === 1 ? 2 : 1;
    resetGame(loser, config);
    setPhase('playing');
  };

  const handleGoToTitle = () => {
    playSound('menu');
    resetGame();
    setSeriesState(INITIAL_SERIES_STATE);
    setPhase('title');
  };

  const handleChangeDeck = () => {
    playSound('menu');
    setSeriesState(INITIAL_SERIES_STATE);
    setPhase('config');
  };

  const handleOpenZoomDialog = () => {
    playSound('menu');
    setShowZoomDialog(true);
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
        seriesState={seriesState}
      />
    );
  }

  if (phase === 'configForSeries') {
    return (
      <DeckConfig 
        onStartGame={handleStartGame}
        onBack={() => setPhase('playing')}
        hasActiveGame={false}
        initialAudioSettings={audioSettings}
        initialMode={gameMode}
        initialConfig={deckConfig}
        seriesState={seriesState}
        onContinueSeriesNewDeck={handleContinueSeriesNewDeck}
      />
    );
  }

  return (
    <div className="h-screen bg-gradient-to-b from-[hsl(25,50%,5%)] via-background to-[hsl(15,60%,8%)] flex flex-col overflow-hidden relative animate-[fade-in_0.4s_ease-out]">
      {/* Sunset glow overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-[hsl(5,70%,12%,0.2)] via-transparent to-[hsl(35,70%,15%,0.15)] pointer-events-none" />
      
      {/* Top Bar */}
      {seriesState.enabled ? (
        // Best of 3 layout - compact with scoreboard in center
        <div className="flex items-center justify-between px-1 py-1 shrink-0 relative z-20 bg-gradient-to-b from-card/80 to-transparent">
          <div className="flex">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleGoToTitle}
              className="text-sand/70 hover:text-gold font-western text-xs px-1.5 h-7"
            >
              <Home className="w-3.5 h-3.5" />
            </Button>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={handleOpenZoomDialog}
              className="text-sand/70 hover:text-gold font-western text-xs px-1.5 h-7"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </Button>
          </div>
          
          {/* Series Score Display */}
          {!seriesState.isComplete && (
            <div className="flex items-center gap-1.5 px-2 py-0.5 bg-card rounded-lg border border-gold/30">
              <span className="font-western text-player1 text-xs">{seriesState.scores.posse1}</span>
              <span className="text-gold text-[10px]">-</span>
              <span className="font-western text-player2 text-xs">{seriesState.scores.posse2}</span>
            </div>
          )}

          <div className="flex">
            {/* Sheriff counter for law mode when series is active */}
            {gameMode === 'law' && (
              <div className="flex items-center gap-0.5 px-1.5 py-0.5 bg-card/50 rounded border border-border mr-0.5">
                <span className="text-[10px] text-muted-foreground">🤠</span>
                <span className="font-western text-gold text-xs">{remainingSheriffs}</span>
              </div>
            )}
            
            <Button
              variant="ghost"
              size="sm"
              onClick={handleRulesClick}
              className="text-sand/70 hover:text-gold font-western text-xs px-1.5 h-7"
            >
              <HelpCircle className="w-3.5 h-3.5" />
            </Button>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={handleEditCardsClick}
              className="text-sand/70 hover:text-gold font-western text-xs px-1.5 h-7"
            >
              <Settings className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>
      ) : (
        // Single game layout - evenly spaced buttons
        <div className="flex items-center justify-evenly px-1 py-1 shrink-0 relative z-20 bg-gradient-to-b from-card/80 to-transparent">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleGoToTitle}
            className="text-sand/70 hover:text-gold font-western text-xs px-1.5 h-7"
          >
            <Home className="w-3.5 h-3.5 mr-1" />
            Menu
          </Button>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={handleOpenZoomDialog}
            className="text-sand/70 hover:text-gold font-western text-xs px-1.5 h-7"
          >
            <ZoomIn className="w-3.5 h-3.5 mr-1" />
            Zoom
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
            onClick={handleRulesClick}
            className="text-sand/70 hover:text-gold font-western text-xs px-1.5 h-7"
          >
            <HelpCircle className="w-3.5 h-3.5 mr-1" />
            Rules
          </Button>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={handleEditCardsClick}
            className="text-sand/70 hover:text-gold font-western text-xs px-1.5 h-7"
          >
            <Settings className="w-3.5 h-3.5 mr-1" />
            Edit
          </Button>
        </div>
      )}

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
              onClick={() => {
                playSound('menu');
                setShowZoomDialog(false);
              }}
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

      {/* Tumbleweed for idle players */}
      {phase === 'playing' && !gameState.gameOver && (
        <Tumbleweed
          shouldTrigger={tumbleweedTrigger}
          onComplete={handleTumbleweedComplete}
          audioSettings={audioSettings}
          forceHide={!!gameState.revealedActionCard}
        />
      )}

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
          onChangeDeck={handleChangeDeck}
          onNewGame={handleGoToTitle}
          cards={gameState.cards}
          victoryPathCards={gameState.victoryPathCards}
          seriesState={seriesState}
          onContinueSameDeck={handleContinueSameDeck}
          onContinueNewDeck={handleContinueNewDeck}
        />
      )}
    </div>
  );
}