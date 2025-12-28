import { memo, useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Home, Users, Star, Settings, BookOpen, Volume2 } from 'lucide-react';
import { GameBoard } from '../GameBoard';
import { RulesScreen } from '../RulesScreen';
import { ActionReveal } from '../ActionReveal';
import { GamePlayer } from '@/types/multiplayer';
import { Card, GameState, DeckConfig, GameMode, AudioSettings } from '@/types/game';
import { useSoundEffects } from '@/hooks/useSoundEffects';
import { HostControlsModal } from './HostControlsModal';
import { DeckConfigModal } from './DeckConfigModal';
import { MultiplayerWinScreen } from './MultiplayerWinScreen';
import { LobbySoundSettings } from './LobbySoundSettings';

// Import card images
import drawCard from '@/assets/cards/draw.png';
import drinkCard from '@/assets/cards/drink.png';
import stickem from '@/assets/cards/stickem.png';
import lassoCard from '@/assets/cards/lasso.png';
import rideCard from '@/assets/cards/ride.png';
import sheriffCard from '@/assets/cards/sheriff.png';

const cardImages: Record<string, string> = {
  draw: drawCard,
  drink: drinkCard,
  stickem: stickem,
  lasso: lassoCard,
  ride: rideCard,
  sheriff: sheriffCard,
};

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
  
  // Track previous revealed card to detect new reveals
  const prevRevealedCardRef = useRef<string | null>(null);
  
  // Find current active player's name
  const activePlayer = players.find(p => p.player_id === currentTurnPlayerId);
  const activeTeam = gameState.currentPlayer;
  
  // Check if there's a deputy in the game (for even teams, there won't be one)
  const hasDeputy = players.some(p => p.is_deputy);
  
  // Only the current turn player can flip cards (prevents "can't flip first card" desyncs)
  const actuallyMyTurn = currentTurnPlayerId === currentPlayerId && !isDeputy && !gameState.revealedActionCard && !gameState.showingLossPath && !gameState.showingVictoryPath;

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

  // Play action/sheriff card sounds when revealed - ALL devices hear this at the same time
  useEffect(() => {
    const currentCardId = gameState.revealedActionCard?.id || null;
    
    // Only play sound if this is a NEW reveal (not just a re-render)
    if (currentCardId && currentCardId !== prevRevealedCardRef.current) {
      const cardType = gameState.revealedActionCard?.type;
      if (cardType) {
        playCardSound(cardType);
      }
    }
    
    prevRevealedCardRef.current = currentCardId;
  }, [gameState.revealedActionCard?.id, gameState.revealedActionCard?.type, playCardSound]);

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

  // Handle card flip - pathway sounds play instantly, action/sheriff sounds play via useEffect for sync
  const handleFlipCard = (cardId: string) => {
    if (!actuallyMyTurn) return;
    
    const card = gameState.cards.find(c => c.id === cardId);
    if (card && !card.isFlipped && gameState.validMoves.includes(cardId)) {
      // Only play pathway sound instantly (action/sheriff sounds handled by useEffect for sync)
      if (card.type === 'pathway') {
        playCardSound(card.type);
      }
      
      onFlipCard(cardId);
    }
  };

  // Handle deputy choice (when there IS a deputy)
  const handleDeputyChoice = (team: 1 | 2) => {
    playSound('claimgold');
    onDeclareWinner(team);
  };

  // Handle player claim when there's NO deputy (any player can tap like single-player)
  const handlePlayerClaim = (claimingTeam: 1 | 2) => {
    // Any player can tap - first tap wins (server handles race conditions)
    onDeclareWinner(claimingTeam);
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
        
        {/* Current turn indicator - color coded by team */}
        <div className={`flex items-center gap-2 px-3 py-1 rounded-lg border ${
          actuallyMyTurn 
            ? 'bg-primary/20 border-primary/50 animate-pulse' 
            : activeTeam === 1
              ? 'bg-blue-500/20 border-blue-500/50'
              : 'bg-red-500/20 border-red-500/50'
        }`}>
          {isDeputy ? (
            <>
              <Star className="w-4 h-4 text-gold" />
              <span className="font-western text-gold text-sm">Deputy</span>
            </>
          ) : (
            <>
              <Users className={`w-4 h-4 ${
                actuallyMyTurn ? 'text-primary' : activeTeam === 1 ? 'text-blue-400' : 'text-red-400'
              }`} />
              <span className={`font-western text-sm ${
                actuallyMyTurn ? 'text-primary' : activeTeam === 1 ? 'text-blue-400' : 'text-red-400'
              }`}>
                {actuallyMyTurn ? 'YOUR TURN!' : `${activePlayer?.player_name || 'Waiting...'}'s turn`}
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

      {/* Posse indicators at ends of board */}
      <div className="absolute top-16 right-4 z-10">
        <div className={`px-3 py-2 rounded-lg ${
          activeTeam === 2 ? 'bg-red-500/30 border-2 border-red-500/60' : 'bg-red-500/10 border border-red-500/30'
        }`}>
          <span className="font-western text-red-400 text-xs">POSSE 2</span>
        </div>
      </div>
      <div className="absolute bottom-20 left-4 z-10">
        <div className={`px-3 py-2 rounded-lg ${
          activeTeam === 1 ? 'bg-blue-500/30 border-2 border-blue-500/60' : 'bg-blue-500/10 border border-blue-500/30'
        }`}>
          <span className="font-western text-blue-400 text-xs">POSSE 1</span>
        </div>
      </div>

      {/* Game Board */}
      <div className="flex-1 overflow-hidden px-8">
        <GameBoard
          cards={gameState.cards}
          validMoves={actuallyMyTurn ? gameState.validMoves : []}
          currentPlayer={gameState.currentPlayer}
          victoryPathCards={gameState.victoryPathCards}
          lossPathCards={gameState.lossPathCards}
          showingPath={gameState.showingVictoryPath || gameState.showingLossPath}
          isDealing={isDealing}
          rotateForTeam2={myTeam === 2}
          hideTeamLabels={true}
          myTeam={myTeam}
          onCardClick={handleFlipCard}
        />
      </div>


      {/* WITH DEPUTY: Deputy overlay for action cards - shows card AND choice buttons (or continue for sheriff) */}
      {hasDeputy && isDeputy && gameState.revealedActionCard && (
        <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-background/80 backdrop-blur-xl p-4">
          {/* Card display */}
          <div className="w-56 h-80 sm:w-72 sm:h-[26rem] rounded-xl overflow-hidden mb-6 shadow-2xl">
            <img
              src={cardImages[gameState.revealedActionCard.type] || cardImages.sheriff}
              alt={gameState.revealedActionCard.type}
              className="w-full h-full object-cover"
            />
          </div>
          
          {/* Sheriff card - just continue button, no decision needed */}
          {gameState.revealedActionCard.type === 'sheriff' ? (
            <div className="bg-card border-2 border-gold rounded-lg p-6 max-w-sm w-full text-center">
              <Star className="w-8 h-8 text-gold mx-auto mb-2" />
              <h2 className="font-title text-xl text-gold mb-2">SHERIFF!</h2>
              <p className="font-western text-sand/80 mb-4 text-sm">
                Turn passes to the other posse
              </p>
              <Button
                onClick={() => handleDeputyChoice(gameState.currentPlayer === 1 ? 2 : 1)}
                className="w-full py-4 font-western text-lg bg-gold/80 hover:bg-gold text-background"
              >
                Continue
              </Button>
            </div>
          ) : (
            /* Other action cards - deputy decides which team reacted first */
            <div className="bg-card border-2 border-gold rounded-lg p-6 max-w-sm w-full text-center">
              <Star className="w-8 h-8 text-gold mx-auto mb-2" />
              <h2 className="font-title text-xl text-gold mb-2">DEPUTY'S CALL!</h2>
              <p className="font-western text-sand/80 mb-4 text-sm">
                Who reacted fastest?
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
          )}
        </div>
      )}

      {/* WITH DEPUTY: Action Card Reveal (for non-deputy team players - they see waiting message) */}
      {hasDeputy && gameState.revealedActionCard && !isDeputy && (
        <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-background/80 backdrop-blur-xl">
          {/* Card display */}
          <div className="w-56 h-80 sm:w-72 sm:h-[26rem] rounded-xl overflow-hidden mb-6 shadow-2xl">
            <img
              src={cardImages[gameState.revealedActionCard.type] || cardImages.sheriff}
              alt={gameState.revealedActionCard.type}
              className="w-full h-full object-cover"
            />
          </div>
          
          {/* Sheriff card - show "caught" message if it was my team's turn */}
          {gameState.revealedActionCard.type === 'sheriff' && activeTeam === myTeam ? (
            <div className="px-6 py-4 rounded-lg border-2 bg-red-500/30 border-red-500/60 text-center">
              <h2 className="font-title text-2xl text-red-400 mb-2">BUSTED!</h2>
              <p className="font-western text-red-300 text-sm">
                The Sheriff caught you red-handed, partner!
              </p>
            </div>
          ) : (
            /* Waiting for Deputy message - team colored */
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
                  Waiting for the Deputy...
                </span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* NO DEPUTY: Use single-player style ActionReveal - any player can tap */}
      {!hasDeputy && gameState.revealedActionCard && (
        <ActionReveal
          card={gameState.revealedActionCard}
          currentPlayer={gameState.currentPlayer}
          onPlayerClaim={handlePlayerClaim}
          isGameWinningCard={gameState.showingVictoryPath}
        />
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
