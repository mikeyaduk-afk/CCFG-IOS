import { useState, useEffect } from 'react';
import { DeckConfig as DeckConfigType, DEFAULT_DECK_CONFIG, GameMode, AudioSettings, DEFAULT_AUDIO_SETTINGS } from '@/types/game';
import { useGameState } from '@/hooks/useGameState';
import { useImagePreloader } from '@/hooks/useImagePreloader';
import { useSoundEffects } from '@/hooks/useSoundEffects';
import { useMultiplayer } from '@/hooks/useMultiplayer';
import { TitleScreen } from './TitleScreen';
import { RulesScreen } from './RulesScreen';
import { DeckConfig } from './DeckConfig';
import { GameBoard } from './GameBoard';
import { ActionReveal } from './ActionReveal';
import { WinScreen } from './WinScreen';
import { MultiplayerMenu, MultiplayerLobby, TeamSelection, MultiplayerGame } from './multiplayer';
import { Button } from '@/components/ui/button';
import { HelpCircle, Settings, Home } from 'lucide-react';

type GamePhase = 'title' | 'rules' | 'config' | 'configFromGame' | 'playing' | 'rulesFromGame' | 'multiplayer';

export function Game() {
  const [phase, setPhase] = useState<GamePhase>('title');
  const [deckConfig, setDeckConfig] = useState<DeckConfigType>(DEFAULT_DECK_CONFIG);
  const [gameMode, setGameMode] = useState<GameMode>('classic');
  const [audioSettings, setAudioSettings] = useState<AudioSettings>(DEFAULT_AUDIO_SETTINGS);
  const [isDealing, setIsDealing] = useState(false);
  const { gameState, flipCard, claimAction, resetGame, remainingSheriffs } = useGameState(deckConfig, gameMode);
  const { imagesLoaded, loadProgress } = useImagePreloader();
  const { playSound, playCardSound, playWinSound } = useSoundEffects(audioSettings);
  
  // Multiplayer state
  const multiplayer = useMultiplayer();

  // Wrapper for flipCard that plays sounds
  const handleFlipCard = (cardId: string) => {
    const card = gameState.cards.find(c => c.id === cardId);
    if (card && !card.isFlipped && gameState.validMoves.includes(cardId)) {
      // Check if this is the winning pathway card (final row for current player)
      const isWinningPathway = card.type === 'pathway' && 
        card.position.row === (gameState.currentPlayer === 1 ? 0 : 6);
      
      // Play sound at 90 degrees (halfway through 400ms flip = 200ms)
      // Skip pathway sound if it's the winning card - the win sound will play instead
      if (!isWinningPathway) {
        setTimeout(() => {
          playCardSound(card.type);
        }, 200);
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

  // Only show resume button when coming from game screen (configFromGame phase)
  const showResumeButton = phase === 'configFromGame' && !gameState.gameOver;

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
    multiplayer.leaveRoom();
    setPhase('title');
  };

  // Multiplayer handlers
  const handleHostGame = async (name: string) => {
    await multiplayer.createRoom(name);
  };

  const handleJoinGame = async (code: string, name: string) => {
    await multiplayer.joinRoom(code, name);
  };

  const handleStartMultiplayerGame = async () => {
    await multiplayer.startGame();
  };

  const handleBackFromMultiplayer = () => {
    multiplayer.leaveRoom();
    setPhase('title');
  };

  if (phase === 'title') {
    return (
      <TitleScreen
        onPlay={() => setPhase('config')}
        onRules={() => setPhase('rules')}
        onMultiplayer={() => setPhase('multiplayer')}
      />
    );
  }

  // Multiplayer flow
  if (phase === 'multiplayer') {
    // Show multiplayer menu if no room
    if (!multiplayer.room) {
      return (
        <MultiplayerMenu
          onHostGame={handleHostGame}
          onJoinGame={handleJoinGame}
          onBack={() => setPhase('title')}
          isLoading={multiplayer.isLoading}
          error={multiplayer.error}
        />
      );
    }

    // Use room status to determine phase
    const roomStatus = multiplayer.room.status;

    // Show lobby while waiting for players
    if (roomStatus === 'waiting') {
      return (
        <MultiplayerLobby
          room={multiplayer.room}
          players={multiplayer.players}
          isHost={multiplayer.isHost}
          onStartTeamSelection={multiplayer.startTeamSelection}
          onLeave={handleBackFromMultiplayer}
          onUpdateConfig={multiplayer.updateGameConfig}
          onKickPlayer={multiplayer.kickPlayer}
          audioSettings={audioSettings}
          onAudioSettingsChange={setAudioSettings}
        />
      );
    }

    // Show team selection
    if (roomStatus === 'team_select') {
      return (
        <TeamSelection
          room={multiplayer.room}
          players={multiplayer.players}
          currentPlayerId={multiplayer.currentPlayerId}
          isHost={multiplayer.isHost}
          onSelectTeam={multiplayer.selectTeam}
          onStartGame={handleStartMultiplayerGame}
          onBack={multiplayer.goToLobby}
        />
      );
    }

    // Show multiplayer game (wait for images to load)
    if ((roomStatus === 'playing' || roomStatus === 'finished') && multiplayer.gameState) {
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
      return (
          <MultiplayerGame
            gameState={multiplayer.gameState}
            deckConfig={multiplayer.room.deck_config}
            gameMode={multiplayer.room.game_mode}
            players={multiplayer.players}
            currentPlayerId={multiplayer.currentPlayerId}
            currentTurnPlayerId={multiplayer.room.current_player_id}
            isMyTurn={multiplayer.isMyTurn}
            isDeputy={multiplayer.isDeputy}
            myTeam={multiplayer.myTeam}
            isHost={multiplayer.isHost}
            audioSettings={audioSettings}
            onAudioSettingsChange={setAudioSettings}
            onFlipCard={multiplayer.flipCard}
            onDeclareWinner={multiplayer.declareActionWinner}
            onBoardReset={multiplayer.handleBoardReset}
            onVictoryFinalize={multiplayer.handleVictoryFinalize}
            onPlayAgainSameTeams={multiplayer.playAgainSameTeams}
            onPlayAgainRandomTeams={multiplayer.playAgainRandomTeams}
            onAssignNewTeams={multiplayer.goToTeamSelection}
            onRestartGame={multiplayer.restartGame}
            onUpdateConfig={multiplayer.updateGameConfig}
            onUpdatePlayerTeam={multiplayer.updatePlayerTeam}
            onSetDeputy={multiplayer.setPlayerDeputy}
            onSwapPlayers={multiplayer.swapPlayers}
            onKickPlayer={multiplayer.kickPlayer}
            onLeave={handleBackFromMultiplayer}
            isGameInProgress={roomStatus === 'playing'}
          />
        );
    }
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
        <Button
          variant="ghost"
          size="sm"
          onClick={handleGoToTitle}
          className="text-sand/70 hover:text-gold font-western"
        >
          <Home className="w-4 h-4 mr-1" />
          Menu
        </Button>
        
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
        />
      )}
    </div>
  );
}
