import { memo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Users, UserPlus, ArrowLeft } from 'lucide-react';
import { useSoundEffects } from '@/hooks/useSoundEffects';

interface MultiplayerMenuProps {
  onHostGame: (name: string) => void;
  onJoinGame: (code: string, name: string) => void;
  onBack: () => void;
  isLoading: boolean;
  error: string | null;
}

export const MultiplayerMenu = memo(function MultiplayerMenu({
  onHostGame,
  onJoinGame,
  onBack,
  isLoading,
  error,
}: MultiplayerMenuProps) {
  const [mode, setMode] = useState<'menu' | 'host' | 'join'>('menu');
  const [playerName, setPlayerName] = useState('');
  const [roomCode, setRoomCode] = useState('');
  const { playSound } = useSoundEffects();

  const handleHostClick = () => {
    playSound('menu');
    setMode('host');
  };

  const handleJoinClick = () => {
    playSound('menu');
    setMode('join');
  };

  const handleBack = () => {
    playSound('menu');
    if (mode === 'menu') {
      onBack();
    } else {
      setMode('menu');
    }
  };

  const handleHostSubmit = () => {
    if (playerName.trim()) {
      playSound('startgame');
      onHostGame(playerName.trim());
    }
  };

  const handleJoinSubmit = () => {
    if (playerName.trim() && roomCode.trim().length === 4) {
      playSound('startgame');
      onJoinGame(roomCode.trim(), playerName.trim());
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[hsl(25,50%,5%)] via-background to-[hsl(15,60%,8%)] flex flex-col items-center justify-center p-6 relative overflow-hidden animate-[fade-in_0.4s_ease-out]">
      {/* Background overlays */}
      <div className="absolute inset-0 bg-gradient-to-t from-[hsl(5,80%,15%,0.3)] via-transparent to-[hsl(35,80%,20%,0.2)] pointer-events-none" />
      
      {/* Back button */}
      <button
        onClick={handleBack}
        className="absolute top-4 left-4 z-20 flex items-center gap-1 text-sand/70 hover:text-gold transition-colors font-western"
      >
        <ArrowLeft className="w-5 h-5" />
        <span className="text-sm">Back</span>
      </button>

      <div className="relative z-10 w-full max-w-sm">
        {/* Title */}
        <div className="text-center mb-8">
          <h1 
            className="font-title text-4xl text-gold mb-2"
            style={{ textShadow: '0 0 20px hsl(38 100% 50% / 0.5), 0 4px 8px rgba(0,0,0,0.8)' }}
          >
            MULTIPLAYER
          </h1>
          <p className="font-western text-sand/70 text-sm">
            {mode === 'menu' && 'Round up your posse!'}
            {mode === 'host' && 'Create a new game'}
            {mode === 'join' && 'Enter the room code'}
          </p>
        </div>

        {/* Error message */}
        {error && (
          <div className="mb-4 p-3 bg-red-900/50 border border-red-500/50 rounded-lg text-center">
            <p className="text-red-300 font-western text-sm">{error}</p>
          </div>
        )}

        {mode === 'menu' && (
          <div className="flex flex-col gap-4">
            <Button
              onClick={handleHostClick}
              size="lg"
              className="font-western text-xl py-8 bg-gradient-to-b from-primary via-primary to-rust text-primary-foreground shadow-[0_4px_0_hsl(8,75%,30%),0_8px_20px_rgba(0,0,0,0.5)] border-t border-gold/30 transition-all hover:translate-y-1 hover:shadow-[0_2px_0_hsl(8,75%,30%),0_4px_10px_rgba(0,0,0,0.5)]"
            >
              <Users className="w-6 h-6 mr-3" />
              HOST GAME
            </Button>
            
            <Button
              onClick={handleJoinClick}
              variant="outline"
              size="lg"
              className="font-western text-xl py-8 border-2 border-gold/60 text-gold bg-card/50 hover:bg-gold/20 hover:text-gold shadow-[0_4px_0_hsl(30,40%,15%),0_8px_20px_rgba(0,0,0,0.4)] transition-all hover:translate-y-1 hover:shadow-[0_2px_0_hsl(30,40%,15%),0_4px_10px_rgba(0,0,0,0.4)]"
            >
              <UserPlus className="w-6 h-6 mr-3" />
              JOIN GAME
            </Button>
          </div>
        )}

        {mode === 'host' && (
          <div className="flex flex-col gap-4">
            <div>
              <label className="font-western text-sand/80 text-sm block mb-2">Your Name</label>
              <Input
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                placeholder="Enter your name..."
                maxLength={20}
                className="font-western text-lg py-6 bg-card/80 border-gold/40 text-sand placeholder:text-sand/40 focus:border-gold"
                autoFocus
              />
            </div>
            
            <Button
              onClick={handleHostSubmit}
              disabled={!playerName.trim() || isLoading}
              size="lg"
              className="font-western text-xl py-6 bg-gradient-to-b from-primary via-primary to-rust text-primary-foreground disabled:opacity-50"
            >
              {isLoading ? 'CREATING...' : 'CREATE ROOM'}
            </Button>
          </div>
        )}

        {mode === 'join' && (
          <div className="flex flex-col gap-4">
            <div>
              <label className="font-western text-sand/80 text-sm block mb-2">Your Name</label>
              <Input
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                placeholder="Enter your name..."
                maxLength={20}
                className="font-western text-lg py-6 bg-card/80 border-gold/40 text-sand placeholder:text-sand/40 focus:border-gold"
                autoFocus
              />
            </div>
            
            <div>
              <label className="font-western text-sand/80 text-sm block mb-2">Room Code</label>
              <Input
                value={roomCode}
                onChange={(e) => setRoomCode(e.target.value.replace(/\D/g, '').slice(0, 4))}
                placeholder="1234"
                maxLength={4}
                className="font-western text-3xl py-6 bg-card/80 border-gold/40 text-gold text-center tracking-[0.5em] placeholder:text-sand/40 placeholder:tracking-[0.5em] focus:border-gold"
                inputMode="numeric"
              />
            </div>
            
            <Button
              onClick={handleJoinSubmit}
              disabled={!playerName.trim() || roomCode.length !== 4 || isLoading}
              size="lg"
              className="font-western text-xl py-6 bg-gradient-to-b from-primary via-primary to-rust text-primary-foreground disabled:opacity-50"
            >
              {isLoading ? 'JOINING...' : 'JOIN ROOM'}
            </Button>
          </div>
        )}
      </div>

      {/* Corner decorations */}
      <div className="absolute top-4 right-4 text-gold/30 text-2xl">✦</div>
      <div className="absolute bottom-4 left-4 text-gold/30 text-2xl">✦</div>
      <div className="absolute bottom-4 right-4 text-gold/30 text-2xl">✦</div>
    </div>
  );
});
