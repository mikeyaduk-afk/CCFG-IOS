import { memo, useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Home, Users, Star, ArrowRight, Settings, BookOpen, Volume2 } from 'lucide-react';
import { GameBoard } from '../GameBoard';
import { ActionReveal } from '../ActionReveal';
import { RulesScreen } from '../RulesScreen';
import { GamePlayer } from '@/types/multiplayer';
import { Card, GameState, DeckConfig, GameMode, AudioSettings } from '@/types/game';
import { useSoundEffects } from '@/hooks/useSoundEffects';
import { HostControlsModal } from './HostControlsModal';
import { DeckConfigModal } from './DeckConfigModal';
import { MultiplayerWinScreen } from './MultiplayerWinScreen';
import { LobbySoundSettings } from './LobbySoundSettings';

interface MultiplayerGameProps {
  gameState: GameState;
  deckConfig: DeckConfig;
  gameMode: GameMode;
  players: GamePlayer[];
  currentPlayerId: string;
  currentTurnPlayerId: string | null;
  isMyTurn: boolean;
  isDeputy: boolean;
  myTeam: 1 | 2 | null;
  isHost: boolean;
  audioSettings: AudioSettings;
  onAudioSettingsChange: (settings: AudioSettings) => void;
  onFlipCard: (cardId: string) => void;
  onDeclareWinner: (winningTeam: 1 | 2) => void;
  onBoardReset: () => void;
  onVictoryFinalize: () => void;
  onPassTurn: () => void;
  onPlayAgainSameTeams: () => void;
  onPlayAgainRandomTeams: () => void;
  onAssignNewTeams: () => void;
  onRestartGame: () => void;
  onUpdateConfig: (mode: GameMode, config: DeckConfig) => void;
  onUpdatePlayerTeam: (playerRecordId: string, team: 1 | 2 | null) => void;
  onSetDeputy: (playerRecordId: string) => void;
  onLeave: () => void;
}

export const MultiplayerGame = memo(function MultiplayerGame({
  gameState,
  deckConfig,
  gameMode,
  players,
  currentPlayerId,
  currentTurnPlayerId,
  isMyTurn,
  isDeputy,
  myTeam,
  isHost,
  audioSettings,
  onAudioSettingsChange,
  onFlipCard,
  onDeclareWinner,
  onBoardReset,
  onVictoryFinalize,
  onPassTurn,
  onPlayAgainSameTeams,
  onPlayAgainRandomTeams,
  onAssignNewTeams,
  onRestartGame,
  onUpdateConfig,
  onUpdatePlayerTeam,
  onSetDeputy,
  onLeave,
}: MultiplayerGameProps) {
  const [isDealing, setIsDealing] = useState(true);
  const [showRules, setShowRules] = useState(false);
  const [showHostControls, setShowHostControls] = useState(false);
  const [showDeckConfig, setShowDeckConfig] = useState(false);
  const [showSoundSettings, setShowSoundSettings] = useState(false);
  const { playSound, playCardSound, playWinSound } = useSoundEffects(audioSettings);
  
  // Find current active player's name
  const activePlayer = players.find(p => p.player_id === currentTurnPlayerId);
  const activeTeam = gameState.currentPlayer;

  // Dealing animation
  useEffect(() => {
    const timer = setTimeout(() => setIsDealing(false), 1200);
    return () => clearTimeout(timer);
  }, []);

  // Reset dealing animation when board resets
  useEffect(() => {
    if (gameState.isResetting) {
      setIsDealing(true);
      const timer = setTimeout(() => setIsDealing(false), 1200);
      return () => clearTimeout(timer);
    }
  }, [gameState.isResetting]);

  // Play victory sound when game ends
  useEffect(() => {
    if (gameState.showingVictoryPath && gameState.winner) {
      playWinSound(gameState.winner);
      
      // Host finalizes victory after animation
      if (isHost) {
        const timer = setTimeout(() => {
          onVictoryFinalize();
        }, 2000);
        return () => clearTimeout(timer);
      }
    }
  }, [gameState.showingVictoryPath, gameState.winner, playWinSound, isHost, onVictoryFinalize]);

  // Play loss sound and handle board reset
  useEffect(() => {
    if (gameState.showingLossPath) {
      playSound('losepath');
      
      // Host triggers board reset after animation
      if (isHost) {
        const timer = setTimeout(() => {
          onBoardReset();
        }, 2000);
        return () => clearTimeout(timer);
      }
    }
  }, [gameState.showingLossPath, playSound, isHost, onBoardReset]);

  // Handle card flip with sound
  const handleFlipCard = (cardId: string) => {
    if (!isMyTurn) return;
    
    const card = gameState.cards.find(c => c.id === cardId);
    if (card && !card.isFlipped && gameState.validMoves.includes(cardId)) {
      // Play sound at 90 degrees (halfway through flip animation)
      setTimeout(() => {
        playCardSound(card.type);
      }, 200);
      
      onFlipCard(cardId);
    }
  };

  // Handle deputy choice
  const handleDeputyChoice = (team: 1 | 2) => {
    playSound('claimgold');
    onDeclareWinner(team);
  };

  // Handle opening rules
  const handleOpenRules = () => {
    playSound('rules');
    setShowRules(true);
  };

  // Handle deck config save with restart
  const handleSaveConfig = (mode: GameMode, config: DeckConfig) => {
    onUpdateConfig(mode, config);
    onRestartGame();
  };

  // Show rules screen
  if (showRules) {
    return (
      <RulesScreen
        onBack={() => setShowRules(false)}
        onPlay={() => setShowRules(false)}
        isFromGame={true}
      />
    );
  }

  return (
    <div className="h-screen bg-gradient-to-b from-[hsl(25,50%,5%)] via-background to-[hsl(15,60%,8%)] flex flex-col overflow-hidden relative animate-[fade-in_0.4s_ease-out]">
      {/* Sunset glow overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-[hsl(5,70%,12%,0.2)] via-transparent to-[hsl(35,70%,15%,0.15)] pointer-events-none" />
      
      {/* Host Controls Modal */}
      <HostControlsModal
        open={showHostControls}
        onOpenChange={setShowHostControls}
        players={players}
        onUpdatePlayerTeam={onUpdatePlayerTeam}
        onSetDeputy={onSetDeputy}
        onApplyChanges={() => {}}
      />

      {/* Deck Config Modal */}
      <DeckConfigModal
        open={showDeckConfig}
        onOpenChange={setShowDeckConfig}
        currentMode={gameMode}
        currentConfig={deckConfig}
        onSave={handleSaveConfig}
      />

      {/* Top Bar */}
      <div className="flex items-center justify-between p-2 shrink-0 relative z-20 bg-gradient-to-b from-card/80 to-transparent">
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={onLeave}
            className="text-sand/70 hover:text-gold font-western"
          >
            <Home className="w-4 h-4 mr-1" />
            Leave
          </Button>
          
          {/* Rules button - all players */}
          <Button
            variant="ghost"
            size="sm"
            onClick={handleOpenRules}
            className="text-sand/70 hover:text-gold"
          >
            <BookOpen className="w-4 h-4" />
          </Button>
          
          {/* Sound settings button - all players */}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowSoundSettings(!showSoundSettings)}
            className="text-sand/70 hover:text-gold"
            title="Sound Settings"
          >
            <Volume2 className="w-4 h-4" />
          </Button>
        </div>
        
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
                {isMyTurn ? 'YOUR TURN!' : `${activePlayer?.player_name || 'Waiting...'}'s turn`}
              </span>
            </>
          )}
        </div>

        {/* Team indicator + Host controls */}
        <div className="flex items-center gap-2">
          {isHost && (
            <>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowHostControls(true)}
                className="text-sand/70 hover:text-gold"
                title="Team Management"
              >
                <Users className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowDeckConfig(true)}
                className="text-sand/70 hover:text-gold"
                title="Edit Deck & Restart"
              >
                <Settings className="w-4 h-4" />
              </Button>
            </>
          )}
          {myTeam && (
            <div className={`px-3 py-1 rounded-lg ${
              myTeam === 1 ? 'bg-blue-500/20 border border-blue-500/50' : 'bg-red-500/20 border border-red-500/50'
            }`}>
              <span className={`font-western text-xs ${myTeam === 1 ? 'text-blue-400' : 'text-red-400'}`}>
                Posse {myTeam}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Sound Settings Dropdown */}
      {showSoundSettings && (
        <div className="absolute top-14 left-2 z-30 w-64">
          <LobbySoundSettings
            audioSettings={audioSettings}
            onAudioSettingsChange={onAudioSettingsChange}
          />
        </div>
      )}

      {/* Posse indicators on sides */}
      <div className="absolute left-2 top-1/2 -translate-y-1/2 z-10">
        <div className={`writing-mode-vertical-rl rotate-180 px-2 py-4 rounded-lg ${
          activeTeam === 1 ? 'bg-blue-500/30 border-2 border-blue-500/60' : 'bg-blue-500/10 border border-blue-500/30'
        }`}>
          <span className="font-western text-blue-400 text-xs">POSSE 1</span>
        </div>
      </div>
      <div className="absolute right-2 top-1/2 -translate-y-1/2 z-10">
        <div className={`writing-mode-vertical-lr px-2 py-4 rounded-lg ${
          activeTeam === 2 ? 'bg-red-500/30 border-2 border-red-500/60' : 'bg-red-500/10 border border-red-500/30'
        }`}>
          <span className="font-western text-red-400 text-xs">POSSE 2</span>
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

      {/* Pass turn button for team players with multiple members */}
      {isMyTurn && !gameState.revealedActionCard && !gameState.gameOver && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20">
          <Button
            variant="outline"
            size="sm"
            onClick={onPassTurn}
            className="font-western text-sand/70 hover:text-gold border-gold/30"
          >
            <ArrowRight className="w-4 h-4 mr-1" />
            Pass to Teammate
          </Button>
        </div>
      )}

      {/* Not your turn overlay */}
      {!isMyTurn && !isDeputy && !gameState.revealedActionCard && !gameState.gameOver && !gameState.showingLossPath && !gameState.showingVictoryPath && (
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
                Posse 1
              </Button>
              <Button
                onClick={() => handleDeputyChoice(2)}
                className="flex-1 py-4 font-western text-lg bg-red-600 hover:bg-red-700"
              >
                Posse 2
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Action Card Reveal (for non-deputy players - they see waiting message) */}
      {gameState.revealedActionCard && !isDeputy && (
        <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-background/80 backdrop-blur-xl">
          {/* Card display */}
          <div className="w-56 h-80 sm:w-72 sm:h-[26rem] rounded-xl overflow-hidden mb-6 shadow-2xl">
            <img
              src={(() => {
                const cardImages: Record<string, string> = {
                  draw: '/src/assets/cards/draw.png',
                  drink: '/src/assets/cards/drink.png',
                  stickem: '/src/assets/cards/stickem.png',
                  lasso: '/src/assets/cards/lasso.png',
                  ride: '/src/assets/cards/ride.png',
                  sheriff: '/src/assets/cards/sheriff.png',
                };
                return cardImages[gameState.revealedActionCard!.type] || cardImages.sheriff;
              })()}
              alt={gameState.revealedActionCard.type}
              className="w-full h-full object-cover"
            />
          </div>
          
          {/* Waiting for Deputy message - team colored */}
          <div className={`px-6 py-4 rounded-lg border-2 ${
            myTeam === 1 
              ? 'bg-blue-500/20 border-blue-500/60' 
              : myTeam === 2 
                ? 'bg-red-500/20 border-red-500/60'
                : 'bg-gold/20 border-gold/60'
          }`}>
            <div className="flex items-center gap-3">
              <Star className={`w-6 h-6 ${
                myTeam === 1 ? 'text-blue-400' : myTeam === 2 ? 'text-red-400' : 'text-gold'
              }`} />
              <span className={`font-western text-lg ${
                myTeam === 1 ? 'text-blue-400' : myTeam === 2 ? 'text-red-400' : 'text-gold'
              }`}>
                Waiting for Deputy's decision...
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Win Screen */}
      {gameState.gameOver && gameState.winner && (
        <MultiplayerWinScreen
          winner={gameState.winner}
          isHost={isHost}
          onPlayAgainSameTeams={onPlayAgainSameTeams}
          onPlayAgainRandomTeams={onPlayAgainRandomTeams}
          onAssignNewTeams={onAssignNewTeams}
          onLeave={onLeave}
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
