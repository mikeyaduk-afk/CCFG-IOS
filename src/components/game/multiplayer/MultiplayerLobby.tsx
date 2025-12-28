import { memo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Crown, LogOut, Users, Play, Settings, X } from 'lucide-react';
import { GamePlayer, GameRoom } from '@/types/multiplayer';
import { DeckConfig, GameMode, AudioSettings, DEFAULT_AUDIO_SETTINGS } from '@/types/game';
import { useSoundEffects } from '@/hooks/useSoundEffects';
import { DeckConfigModal } from './DeckConfigModal';
import { LobbySoundSettings } from './LobbySoundSettings';

interface MultiplayerLobbyProps {
  room: GameRoom;
  players: GamePlayer[];
  isHost: boolean;
  onLeave: () => void;
  onStartTeamSelection: () => void;
  onUpdateConfig: (mode: GameMode, config: DeckConfig) => void;
  onKickPlayer: (playerRecordId: string) => void;
  audioSettings: AudioSettings;
  onAudioSettingsChange: (settings: AudioSettings) => void;
}

export const MultiplayerLobby = memo(function MultiplayerLobby({
  room,
  players,
  isHost,
  onLeave,
  onStartTeamSelection,
  onUpdateConfig,
  onKickPlayer,
  audioSettings,
  onAudioSettingsChange,
}: MultiplayerLobbyProps) {
  const { playSound, unlockAudio } = useSoundEffects(audioSettings);
  const [configModalOpen, setConfigModalOpen] = useState(false);

  // Unlock audio on first interaction (fixes mobile autoplay issues)
  const handleFirstInteraction = () => {
    unlockAudio();
  };

  const handleLeave = () => {
    playSound('menu');
    onLeave();
  };

  const handleStart = () => {
    playSound('startgame');
    onStartTeamSelection();
  };

  const handleOpenConfig = () => {
    if (isHost) {
      playSound('menu');
      setConfigModalOpen(true);
    }
  };

  const handleSaveConfig = (mode: GameMode, config: DeckConfig) => {
    onUpdateConfig(mode, config);
  };

  const handleKickPlayer = (playerRecordId: string) => {
    playSound('menu');
    onKickPlayer(playerRecordId);
  };

  const minPlayersReached = players.length >= 2;

  return (
    <div 
      className="min-h-screen bg-gradient-to-b from-[hsl(25,50%,5%)] via-background to-[hsl(15,60%,8%)] flex flex-col p-4 relative overflow-hidden animate-[fade-in_0.4s_ease-out]"
      onTouchStart={handleFirstInteraction}
      onClick={handleFirstInteraction}
    >
      {/* Background overlays */}
      <div className="absolute inset-0 bg-gradient-to-t from-[hsl(5,80%,15%,0.3)] via-transparent to-[hsl(35,80%,20%,0.2)] pointer-events-none" />
      
      {/* Header */}
      <div className="relative z-10 flex items-center justify-between mb-6">
        <Button
          variant="ghost"
          onClick={handleLeave}
          className="text-sand/70 hover:text-red-400 font-western"
        >
          <LogOut className="w-5 h-5 mr-2" />
          Leave
        </Button>
        
      </div>

      {/* Room code display */}
      <div className="relative z-10 text-center mb-8">
        <p className="font-western text-sand/70 text-sm mb-2">ROOM CODE</p>
        <div className="inline-block px-8 py-4 bg-card/80 border-2 border-gold/60 rounded-lg">
          <p 
            className="font-title text-5xl text-gold tracking-[0.3em]"
            style={{ textShadow: '0 0 20px hsl(38 100% 50% / 0.5)' }}
          >
            {room.room_code}
          </p>
        </div>
        <p className="font-western text-sand/50 text-xs mt-3">
          Share this code with your posse!
        </p>
      </div>

      {/* Game mode indicator - clickable for host */}
      <div className="relative z-10 text-center mb-6">
        <button
          onClick={handleOpenConfig}
          disabled={!isHost}
          className={`inline-flex items-center gap-2 px-4 py-2 bg-primary/20 border border-primary/40 rounded-full transition-all ${
            isHost ? 'hover:bg-primary/30 hover:border-primary/60 cursor-pointer' : 'cursor-default'
          }`}
        >
          <span className="font-western text-primary text-sm capitalize">
            {room.game_mode} Deck
          </span>
          {isHost && <Settings className="w-4 h-4 text-primary" />}
        </button>
        {isHost && (
          <p className="text-sand/50 text-xs mt-1 font-western">Tap to change</p>
        )}
      </div>

      {/* Deck Config Modal */}
      <DeckConfigModal
        open={configModalOpen}
        onOpenChange={setConfigModalOpen}
        currentMode={room.game_mode}
        currentConfig={room.deck_config}
        onSave={handleSaveConfig}
      />

      {/* Sound Settings - per player */}
      <div className="relative z-10 mb-4">
        <LobbySoundSettings
          audioSettings={audioSettings}
          onAudioSettingsChange={onAudioSettingsChange}
        />
      </div>

      {/* Players list */}
      <div className="relative z-10 flex-1 overflow-auto">
        <div className="flex items-center gap-2 mb-4">
          <Users className="w-5 h-5 text-gold" />
          <h2 className="font-western text-gold text-lg">
            Players ({players.length})
          </h2>
        </div>

        <div className="space-y-2">
          {players.map((player) => (
            <div
              key={player.id}
              className="flex items-center gap-3 p-3 bg-card/60 border border-border rounded-lg"
            >
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gold/30 to-primary/30 flex items-center justify-center">
                <span className="font-western text-lg text-gold">
                  {player.player_name.charAt(0).toUpperCase()}
                </span>
              </div>
              <span className="font-western text-sand flex-1">
                {player.player_name}
              </span>
              {player.is_host && (
                <Crown className="w-5 h-5 text-gold" />
              )}
              {/* Kick button - only shown to host for non-host players */}
              {isHost && !player.is_host && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleKickPlayer(player.id)}
                  className="text-sand/50 hover:text-red-400 hover:bg-red-400/10 p-1 h-8 w-8"
                  title="Kick player"
                >
                  <X className="w-4 h-4" />
                </Button>
              )}
            </div>
          ))}
        </div>

        {players.length < 2 && (
          <p className="text-center text-sand/50 font-western text-sm mt-4">
            Waiting for more players...
          </p>
        )}
      </div>

      {/* Start button (host only) */}
      {isHost && (
        <div className="relative z-10 mt-6">
          <Button
            onClick={handleStart}
            disabled={!minPlayersReached}
            size="lg"
            className="w-full font-western text-xl py-8 bg-gradient-to-b from-primary via-primary to-rust text-primary-foreground shadow-[0_4px_0_hsl(8,75%,30%),0_8px_20px_rgba(0,0,0,0.5)] border-t border-gold/30 transition-all hover:translate-y-1 hover:shadow-[0_2px_0_hsl(8,75%,30%),0_4px_10px_rgba(0,0,0,0.5)] disabled:opacity-50 disabled:hover:translate-y-0"
          >
            <Play className="w-6 h-6 mr-3" />
            {minPlayersReached ? 'PICK TEAMS' : 'NEED 2+ PLAYERS'}
          </Button>
        </div>
      )}

      {!isHost && (
        <div className="relative z-10 mt-6 text-center">
          <p className="font-western text-sand/60 text-sm">
            Waiting for the host to start...
          </p>
        </div>
      )}

      {/* Corner decorations */}
      <div className="absolute top-4 right-4 text-gold/30 text-2xl pointer-events-none">✦</div>
      <div className="absolute bottom-4 left-4 text-gold/30 text-2xl pointer-events-none">✦</div>
      <div className="absolute bottom-4 right-4 text-gold/30 text-2xl pointer-events-none">✦</div>
    </div>
  );
});
