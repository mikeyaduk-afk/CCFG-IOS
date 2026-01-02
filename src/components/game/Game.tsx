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
import { cn } from '@/lib/utils';

type GamePhase = 'title' | 'rules' | 'config' | 'configFromGame' | 'playing' | 'rulesFromGame' | 'configForSeries';

function useAutoScale() {
  return 0.75;
}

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
  
  const [tumbleweedTrigger, setTumbleweedTrigger] = useState(false);
  const [hasFirstCardFlipped, setHasFirstCardFlipped] = useState(false);
  const tumbleweedTimerRef = useRef<number | null>(null);
  
  const currentZoom = zoomLevel ?? autoScale;
  
  const { gameState, flipCard, claimAction, resetGame, remainingSheriffs } = useGameState(deckConfig, gameMode);
  const { imagesLoaded, loadProgress } = useImagePreloader();
  const { playSound, playCardSound, playWinSound } = useSoundEffects(audioSettings);

  const resetTumbleweedTimer = useCallback(() => {
    if (tumbleweedTimerRef.current) {
      clearTimeout(tumbleweedTimerRef.current);
      tumbleweedTimerRef.current = null;
    }
    setTumbleweedTrigger(false);
    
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

  useEffect(() => {
    if (gameState.revealedActionCard || gameState.gameOver || gameState.showingVictoryPath || gameState.showingLossPath) {
      if (tumbleweedTimerRef.current) {
        clearTimeout(tumbleweedTimerRef.current);
        tumbleweedTimerRef.current = null;
      }
      setTumbleweedTrigger(false);
    }
  }, [gameState.revealedActionCard, gameState.gameOver, gameState.showingVictoryPath, gameState.showingLossPath]);

  const prevRevealedActionCard = useRef(gameState.revealedActionCard);
  useEffect(() => {
    if (prevRevealedActionCard.current && !gameState.revealedActionCard && hasFirstCardFlipped && phase === 'playing' && !gameState.gameOver) {
      resetTumbleweedTimer();
    }
    prevRevealedActionCard.current = gameState.revealedActionCard;
  }, [gameState.revealedActionCard, hasFirstCardFlipped, phase, gameState.gameOver, resetTumbleweedTimer]);

  useEffect(() => {
    return () => {
      if (tumbleweedTimerRef.current) {
        clearTimeout(tumbleweedTimerRef.current);
      }
    };
  }, []);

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

  const handleTumbleweedComplete = useCallback(() => {
    setTumbleweedTrigger(false);
    resetTumbleweedTimer();
  }, [resetTumbleweedTimer]);

  const handleFlipCard = useCallback((cardId: string) => {
    const card = gameState.cards.find(c => c.id === cardId);
    if (card && !card.isFlipped && gameState.validMoves.includes(cardId)) {
      const isActionCard = card.type !== 'pathway';
      const wasFirstFlip = !hasFirstCardFlipped;
      if (wasFirstFlip) setHasFirstCardFlipped(true);
      
      if (!isActionCard) {
        if (wasFirstFlip) {
          if (tumbleweedTimerRef.current) clearTimeout(tumbleweedTimerRef.current);
          tumbleweedTimerRef.current = window.setTimeout(() => setTumbleweedTrigger(true), TUMBLEWEED_IDLE_TIMEOUT);
        } else {
          resetTumbleweedTimer();
        }
      }
      
      const isWinningPathway = card.type === 'pathway' && card.position.row === (gameState.currentPlayer === 1 ? 0 : 6);
      if (!isWinningPathway) playCardSound(card.type);
    }
    flipCard(cardId);
  }, [gameState.cards, gameState.validMoves, gameState.currentPlayer, hasFirstCardFlipped, flipCard, playCardSound, resetTumbleweedTimer]);

  const handleEditCardsClick = () => {
    if (gameState.showingVictoryPath) return; // Ignore during victory animation
    playSound('menu');
    setPhase('configFromGame');
  };

  const handleRulesClick = () => {
    if (gameState.showingVictoryPath) return; // Ignore during victory animation
    playSound('rules');
    setPhase('rulesFromGame');
  };

  useEffect(() => {
    if (isDealing) {
      const timer = setTimeout(() => setIsDealing(false), 1200);
      return () => clearTimeout(timer);
    }
  }, [isDealing]);

  useEffect(() => {
    if (gameState.showingVictoryPath && gameState.winner) {
      const isSeriesChampion = seriesState.enabled && (
        (gameState.winner === 1 && seriesState.scores.posse1 === 1) ||
        (gameState.winner === 2 && seriesState.scores.posse2 === 1)
      );
      playWinSound(gameState.winner, isSeriesChampion);
    }
  }, [gameState.showingVictoryPath, playWinSound, gameState.winner, seriesState.enabled, seriesState.scores.posse1, seriesState.scores.posse2]);

  useEffect(() => {
    if (gameState.showingLossPath) playSound('losepath');
  }, [gameState.showingLossPath, playSound]);

  useEffect(() => {
    if (!gameState.gameOver) hasCountedCurrentGameOverRef.current = false;
  }, [gameState.gameOver]);

  useEffect(() => {
    if (gameState.gameOver && gameState.winner && seriesState.enabled && !seriesState.isComplete) {
      if (hasCountedCurrentGameOverRef.current) return;
      hasCountedCurrentGameOverRef.current = true;
      const newScores = {
        posse1: seriesState.scores.posse1 + (gameState.winner === 1 ? 1 : 0),
        posse2: seriesState.scores.posse2 + (gameState.winner === 2 ? 1 : 0),
      };
      const seriesWinner = newScores.posse1 >= 2 ? 1 : newScores.posse2 >= 2 ? 2 : null;
      setSeriesState(prev => ({ ...prev, scores: newScores, isComplete: seriesWinner !== null, seriesWinner }));
    }
  }, [gameState.gameOver, gameState.winner, seriesState.enabled, seriesState.isComplete, seriesState.scores.posse1, seriesState.scores.posse2]);

  const showResumeButton = phase === 'configFromGame' && !gameState.gameOver;

  if (!imagesLoaded) {
    return (
      <div className="h-screen bg-gradient-to-b from-[hsl(25,50%,5%)] via-background to-[hsl(15,60%,8%)] flex flex-col items-center justify-center">
        <div className="text-center">
          <h1 className="font-western text-4xl text-gold mb-8 animate-pulse">LOADING...</h1>
          <div className="w-64 h-3 bg-card rounded-full border border-border overflow-hidden">
            <div className="h-full bg-gradient-to-r from-amber-600 to-gold transition-all duration-200 ease-out" style={{ width: `${loadProgress}%` }} />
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
    if (bestOf3) {
      setSeriesState({ enabled: true, scores: { posse1: 0, posse2: 0 }, currentGame: 1, lastCountedGame: 0, isComplete: false, seriesWinner: null });
    } else {
      setSeriesState(INITIAL_SERIES_STATE);
    }
    resetGame(1, config);
    setPhase('playing');
  };

  const handleResumeGame = (newAudioSettings: AudioSettings, bestOf3: boolean) => {
    setAudioSettings(newAudioSettings);
    if (bestOf3 && !seriesState.enabled) {
      setSeriesState({ enabled: true, scores: { posse1: 0, posse2: 0 }, currentGame: 1, lastCountedGame: 0, isComplete: false, seriesWinner: null });
    }
    setPhase('playing');
  };

  const handlePlayAgain = () => {
    if (seriesState.isComplete) {
      playSound('menu');
      setSeriesState(INITIAL_SERIES_STATE);
      setPhase('config');
      return;
    }
    playSound('startgame');
    setSeriesState(INITIAL_SERIES_STATE);
    const loser = gameState.winner === 1 ? 2 : 1;
    setIsDealing(true);
    resetGame(loser);
  };

  const handleContinueSameDeck = () => {
    playSound('startgame');
    setSeriesState(prev => ({ ...prev, currentGame: prev.currentGame + 1 }));
    const loser = gameState.winner === 1 ? 2 : 1;
    setIsDealing(true);
    resetGame(loser);
  };

  const handleContinueNewDeck = () => {
    playSound('menu');
    setSeriesState(prev => ({ ...prev, currentGame: prev.currentGame + 1 }));
    setPhase('configForSeries');
  };

  const handleContinueSeriesNewDeck = (config: DeckConfigType, mode: GameMode, newAudioSettings: AudioSettings) => {
    setDeckConfig(config);
    setGameMode(mode);
    setAudioSettings(newAudioSettings);
    setIsDealing(true);
    const loser = gameState.winner === 1 ? 2 : 1;
    resetGame(loser, config);
    setPhase('playing');
  };

  const handleGoToTitle = () => {
    if (gameState.showingVictoryPath) return; // Ignore during victory animation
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
    if (gameState.showingVictoryPath) return; // Ignore during victory animation
    playSound('menu');
    setShowZoomDialog(true);
  };

  if (phase === 'title') return <TitleScreen onPlay={() => setPhase('config')} onRules={() => setPhase('rules')} />;
  if (phase === 'rules') return <RulesScreen onBack={handleGoToTitle} onPlay={() => setPhase('config')} />;
  if (phase === 'rulesFromGame') return <RulesScreen onBack={() => setPhase('playing')} onPlay={() => setPhase('playing')} isFromGame />;
  if (phase === 'config' || phase === 'configFromGame') return <DeckConfig onStartGame={handleStartGame} onResumeGame={handleResumeGame} onBack={phase === 'config' ? () => setPhase('title') : undefined} hasActiveGame={showResumeButton} initialAudioSettings={audioSettings} initialMode={gameMode} initialConfig={deckConfig} seriesState={seriesState} />;
  if (phase === 'configForSeries') return <DeckConfig onStartGame={handleStartGame} hasActiveGame={false} initialAudioSettings={audioSettings} initialMode={gameMode} initialConfig={deckConfig} seriesState={seriesState} onContinueSeriesNewDeck={handleContinueSeriesNewDeck} />;

  return (
    <div className="h-screen bg-gradient-to-b from-[hsl(25,50%,5%)] via-background to-[hsl(15,60%,8%)] flex flex-col overflow-hidden relative animate-[fade-in_0.4s_ease-out]">
      <div className="absolute inset-0 bg-gradient-to-t from-[hsl(5,70%,12%,0.2)] via-transparent to-[hsl(35,70%,15%,0.15)] pointer-events-none" />
      
      {/* Top Bar - Locked during victory path animation */}
      <div className={cn(
        "relative z-20 transition-opacity duration-300",
        gameState.showingVictoryPath ? "pointer-events-none opacity-50" : "opacity-100"
      )}>
        {seriesState.enabled ? (
          <div className="flex items-center justify-center gap-12 px-1 py-1 bg-gradient-to-b from-card/80 to-transparent">
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={handleGoToTitle} className="text-sand/70 hover:text-gold font-western text-xs px-1.5 h-7">
                <Home className="w-3.5 h-3.5" />
              </Button>
              <Button variant="ghost" size="sm" onClick={handleOpenZoomDialog} className="text-sand/70 hover:text-gold font-western text-xs px-1.5 h-7">
                <ZoomIn className="w-3.5 h-3.5" />
              </Button>
            </div>
            <div className="flex flex-col items-center">
              {!seriesState.isComplete && (
                <div className="flex items-center gap-2 px-3 py-0.5 bg-card rounded-lg border border-gold/30">
                  <span className="font-western text-player1 text-sm">{seriesState.scores.posse1}</span>
                  <span className="text-gold text-xs">-</span>
                  <span className="font-western text-player2 text-sm">{seriesState.scores.posse2}</span>
                </div>
              )}
              {gameMode === 'law' && (
                <div className="flex items-center gap-1 mt-0.5 px-1.5 py-0 bg-card/50 rounded border border-border">
                  <span className="text-[10px] text-muted-foreground">🤠</span>
                  <span className="font-western text-gold text-[10px]">{remainingSheriffs}</span>
                </div>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={handleRulesClick} className="text-sand/70 hover:text-gold font-western text-xs px-1.5 h-7">
                <HelpCircle className="w-3.5 h-3.5" />
              </Button>
              <Button variant="ghost" size="sm" onClick={handleEditCardsClick} className="text-sand/70 hover:text-gold font-western text-xs px-1.5 h-7">
                <Settings className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-evenly px-1 py-1 bg-gradient-to-b from-card/80 to-transparent">
            <Button variant="ghost" size="sm" onClick={handleGoToTitle} className="text-sand/70 hover:text-gold font-western text-xs px-1.5 h-7">
              <Home className="w-3.5 h-3.5 mr-1" /> Menu
            </Button>
            <Button variant="ghost" size="sm" onClick={handleOpenZoomDialog} className="text-sand/70 hover:text-gold font-western text-xs px-1.5 h-7">
              <ZoomIn className="w-3.5 h-3.5 mr-1" /> Zoom
            </Button>
            {gameMode === 'law' && (
              <div className="flex items-center gap-2 px-3 py-1 bg-card rounded-lg border border-border">
                <span className="text-xs text-muted-foreground">Sheriffs Left:</span>
                <span className="font-western text-gold text-lg">{remainingSheriffs}</span>
              </div>
            )}
            <Button variant="ghost" size="sm" onClick={handleRulesClick} className="text-sand/70 hover:text-gold font-western text-xs px-1.5 h-7">
              <HelpCircle className="w-3.5 h-3.5 mr-1" /> Rules
            </Button>
            <Button variant="ghost" size="sm" onClick={handleEditCardsClick} className="text-sand/70 hover:text-gold font-western text-xs px-1.5 h-7">
              <Settings className="w-3.5 h-3.5 mr-1" /> Edit
            </Button>
          </div>
        )}
      </div>

      <Dialog open={showZoomDialog} onOpenChange={setShowZoomDialog}>
        <DialogContent className="sm:max-w-md bg-card/95 backdrop-blur-sm border-border" overlayClassName="bg-black/20">
          <DialogHeader>
            <DialogTitle className="font-western text-gold text-xl">Adjust Board Size</DialogTitle>
          </DialogHeader>
          <div className="space-y-6 py-4">
            <div className="flex items-center gap-4">
              <ZoomOut className="w-5 h-5 text-muted-foreground shrink-0" />
              <Slider value={[currentZoom]} onValueChange={([v]) => setZoomLevel(v)} min={0.3} max={1.5} step={0.01} className="flex-1" />
              <ZoomIn className="w-5 h-5 text-muted-foreground shrink-0" />
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Current: {Math.round(currentZoom * 100)}%</span>
              <Button variant="ghost" size="sm" onClick={() => setZoomLevel(null)} disabled={zoomLevel === null} className="text-gold hover:text-gold/80">
                <RotateCcw className="w-4 h-4 mr-1" /> Reset to Auto
              </Button>
            </div>
            <Button onClick={() => { playSound('menu'); setShowZoomDialog(false); }} className="w-full bg-gold hover:bg-gold/90 text-background font-western">OK</Button>
          </div>
        </DialogContent>
      </Dialog>

      <div className="flex-1 overflow-hidden">
        <GameBoard cards={gameState.cards} validMoves={gameState.validMoves} currentPlayer={gameState.currentPlayer} victoryPathCards={gameState.victoryPathCards} lossPathCards={gameState.lossPathCards} showingPath={gameState.showingVictoryPath || gameState.showingLossPath} isDealing={isDealing} zoomLevel={currentZoom} onCardClick={handleFlipCard} />
      </div>

      {phase === 'playing' && !gameState.gameOver && (
        <Tumbleweed shouldTrigger={tumbleweedTrigger} onComplete={handleTumbleweedComplete} audioSettings={audioSettings} forceHide={!!gameState.revealedActionCard} />
      )}

      {gameState.revealedActionCard && (
        <ActionReveal card={gameState.revealedActionCard} currentPlayer={gameState.currentPlayer} onPlayerClaim={claimAction} isGameWinningCard={gameState.revealedActionCard.position.row === (gameState.currentPlayer === 1 ? 0 : 6)} audioSettings={audioSettings} />
      )}

      {gameState.gameOver && gameState.winner && (
        <WinScreen winner={gameState.winner} onPlayAgain={handlePlayAgain} onChangeDeck={handleChangeDeck} onNewGame={handleGoToTitle} cards={gameState.cards} victoryPathCards={gameState.victoryPathCards} seriesState={seriesState} onContinueSameDeck={handleContinueSameDeck} onContinueNewDeck={handleContinueNewDeck} />
      )}
    </div>
  );
}
