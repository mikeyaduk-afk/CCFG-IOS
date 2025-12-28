import { memo } from 'react';
import { Button } from '@/components/ui/button';
import { Users, Shuffle, Play, Crown, Star, ArrowLeft } from 'lucide-react';
import { GamePlayer, GameRoom } from '@/types/multiplayer';
import { useSoundEffects } from '@/hooks/useSoundEffects';

interface TeamSelectionProps {
  room: GameRoom;
  players: GamePlayer[];
  currentPlayerId: string;
  isHost: boolean;
  onSelectTeam: (team: 1 | 2 | 'deputy') => void;
  onStartGame: () => void;
  onBack: () => void;
}

export const TeamSelection = memo(function TeamSelection({
  room,
  players,
  currentPlayerId,
  isHost,
  onSelectTeam,
  onStartGame,
  onBack,
}: TeamSelectionProps) {
  const { playSound } = useSoundEffects();
  
  const currentPlayer = players.find(p => p.player_id === currentPlayerId);
  const myTeam = currentPlayer?.team;
  const amDeputy = currentPlayer?.is_deputy;
  
  const team1Players = players.filter(p => p.team === 1);
  const team2Players = players.filter(p => p.team === 2);
  const deputies = players.filter(p => p.is_deputy);
  const unassignedPlayers = players.filter(p => p.team === null && !p.is_deputy);
  
  // Check if teams are even (same number on each team)
  const teamsEven = team1Players.length === team2Players.length;
  const hasPlayers = team1Players.length > 0 && team2Players.length > 0;
  
  // Can only start if:
  // - All players assigned (either to a team or as deputy)
  // - Teams are even
  // - At least 1 player on each team
  const allAssigned = unassignedPlayers.length === 0;
  const canStart = allAssigned && teamsEven && hasPlayers;

  // 2 players must be on different teams (1v1)
  const isTwoPlayerMode = players.length === 2;

  const handleTeamSelect = (team: 1 | 2 | 'deputy') => {
    playSound('selectmode');
    onSelectTeam(team);
  };

  const handleStart = () => {
    playSound('startgame');
    onStartGame();
  };

  const handleBack = () => {
    playSound('menu');
    onBack();
  };

  const PlayerCard = ({ player }: { player: GamePlayer }) => (
    <div className="flex items-center gap-2 p-2 bg-card/40 rounded-lg">
      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-gold/30 to-primary/30 flex items-center justify-center">
        <span className="font-western text-sm text-gold">
          {player.player_name.charAt(0).toUpperCase()}
        </span>
      </div>
      <span className="font-western text-sand text-sm flex-1 truncate">
        {player.player_name}
      </span>
      {player.is_host && <Crown className="w-4 h-4 text-gold" />}
      {player.player_id === currentPlayerId && <span className="text-primary text-xs">(You)</span>}
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-b from-[hsl(25,50%,5%)] via-background to-[hsl(15,60%,8%)] flex flex-col p-4 relative overflow-hidden animate-[fade-in_0.4s_ease-out]">
      {/* Background overlays */}
      <div className="absolute inset-0 bg-gradient-to-t from-[hsl(5,80%,15%,0.3)] via-transparent to-[hsl(35,80%,20%,0.2)] pointer-events-none" />
      
      {/* Back button */}
      <div className="relative z-10 mb-4">
        <Button
          variant="ghost"
          onClick={handleBack}
          className="text-sand/70 hover:text-gold font-western"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Lobby
        </Button>
      </div>

      {/* Header */}
      <div className="relative z-10 text-center mb-6">
        <h1 
          className="font-title text-3xl text-gold mb-2"
          style={{ textShadow: '0 0 20px hsl(38 100% 50% / 0.5)' }}
        >
          PICK YOUR POSSE
        </h1>
        <p className="font-western text-sand/70 text-sm">
          {amDeputy ? "You're the Deputy!" : myTeam ? `You're in Posse ${myTeam}!` : 'Choose a side, partner'}
        </p>
      </div>

      {/* Seating tip */}
      <div className="relative z-10 mb-4 p-3 bg-gold/10 border border-gold/30 rounded-lg text-center">
        <p className="font-western text-gold/80 text-xs">
          🤠 Tip: Sit next to your teammates so the deputy can judge fairly!
        </p>
      </div>

      {/* Team selection buttons (only if not assigned) */}
      {!myTeam && !amDeputy && (
        <div className="relative z-10 flex gap-3 mb-4">
          <Button
            onClick={() => handleTeamSelect(1)}
            variant="outline"
            className="flex-1 py-6 font-western text-lg border-2 border-blue-500/60 text-blue-400 bg-blue-500/10 hover:bg-blue-500/20"
          >
            <Users className="w-5 h-5 mr-2" />
            Posse 1
          </Button>
          <Button
            onClick={() => handleTeamSelect(2)}
            variant="outline"
            className="flex-1 py-6 font-western text-lg border-2 border-red-500/60 text-red-400 bg-red-500/10 hover:bg-red-500/20"
          >
            <Users className="w-5 h-5 mr-2" />
            Posse 2
          </Button>
        </div>
      )}

      {/* Deputy button - only show if not 2 player mode and not already assigned */}
      {!myTeam && !amDeputy && !isTwoPlayerMode && (
        <Button
          onClick={() => handleTeamSelect('deputy')}
          variant="outline"
          className="relative z-10 mb-4 font-western border-2 border-yellow-500/60 text-yellow-400 bg-yellow-500/10 hover:bg-yellow-500/20"
        >
          <Star className="w-4 h-4 mr-2" />
          Be Deputy (Judge)
        </Button>
      )}

      {/* Change selection buttons (if already assigned) */}
      {(myTeam || amDeputy) && (
        <div className="relative z-10 mb-4">
          <p className="text-sand/60 text-xs text-center mb-2 font-western">Change your selection:</p>
          <div className="flex gap-2">
            {myTeam !== 1 && (
              <Button
                onClick={() => handleTeamSelect(1)}
                variant="outline"
                size="sm"
                className="flex-1 font-western text-sm border border-blue-500/40 text-blue-400 bg-blue-500/10 hover:bg-blue-500/20"
              >
                Posse 1
              </Button>
            )}
            {myTeam !== 2 && (
              <Button
                onClick={() => handleTeamSelect(2)}
                variant="outline"
                size="sm"
                className="flex-1 font-western text-sm border border-red-500/40 text-red-400 bg-red-500/10 hover:bg-red-500/20"
              >
                Posse 2
              </Button>
            )}
            {!amDeputy && !isTwoPlayerMode && (
              <Button
                onClick={() => handleTeamSelect('deputy')}
                variant="outline"
                size="sm"
                className="flex-1 font-western text-sm border border-yellow-500/40 text-yellow-400 bg-yellow-500/10 hover:bg-yellow-500/20"
              >
                Deputy
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Teams display */}
      <div className="relative z-10 flex-1 grid grid-cols-2 gap-4 overflow-auto">
        {/* Posse 1 */}
        <div className="flex flex-col">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-3 h-3 rounded-full bg-blue-500" />
            <h3 className="font-western text-blue-400 text-sm">
              POSSE 1 ({team1Players.length})
            </h3>
          </div>
          <div className="space-y-2 flex-1">
            {team1Players.map(player => (
              <PlayerCard key={player.id} player={player} />
            ))}
            {team1Players.length === 0 && (
              <p className="text-sand/40 text-xs font-western text-center py-4">
                No players yet
              </p>
            )}
          </div>
        </div>

        {/* Posse 2 */}
        <div className="flex flex-col">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-3 h-3 rounded-full bg-red-500" />
            <h3 className="font-western text-red-400 text-sm">
              POSSE 2 ({team2Players.length})
            </h3>
          </div>
          <div className="space-y-2 flex-1">
            {team2Players.map(player => (
              <PlayerCard key={player.id} player={player} />
            ))}
            {team2Players.length === 0 && (
              <p className="text-sand/40 text-xs font-western text-center py-4">
                No players yet
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Deputies section */}
      {deputies.length > 0 && (
        <div className="relative z-10 mt-4 p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
          <div className="flex items-center gap-2 mb-2">
            <Star className="w-4 h-4 text-yellow-400" />
            <span className="font-western text-yellow-400 text-sm">Deputies ({deputies.length})</span>
          </div>
          <div className="space-y-2">
            {deputies.map(player => (
              <PlayerCard key={player.id} player={player} />
            ))}
          </div>
        </div>
      )}

      {/* Unassigned players */}
      {unassignedPlayers.length > 0 && (
        <div className="relative z-10 mt-4 p-3 bg-card/40 rounded-lg">
          <p className="font-western text-sand/60 text-xs mb-2">
            Waiting to pick: {unassignedPlayers.map(p => p.player_name).join(', ')}
          </p>
        </div>
      )}

      {/* Team balance warning */}
      {!teamsEven && team1Players.length > 0 && team2Players.length > 0 && (
        <div className="relative z-10 mt-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-center">
          <p className="font-western text-red-400/80 text-xs">
            ⚠️ Teams must be even to start! ({team1Players.length} vs {team2Players.length})
          </p>
        </div>
      )}

      {/* 2 player mode warning */}
      {isTwoPlayerMode && team1Players.length === 2 && team2Players.length === 0 && (
        <div className="relative z-10 mt-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-center">
          <p className="font-western text-red-400/80 text-xs">
            ⚠️ With 2 players, you must be on opposite teams (1v1)
          </p>
        </div>
      )}

      {/* Start button (host only) */}
      {isHost && (
        <div className="relative z-10 mt-6">
          <Button
            onClick={handleStart}
            disabled={!canStart}
            size="lg"
            className="w-full font-western text-xl py-8 bg-gradient-to-b from-primary via-primary to-rust text-primary-foreground shadow-[0_4px_0_hsl(8,75%,30%),0_8px_20px_rgba(0,0,0,0.5)] border-t border-gold/30 transition-all hover:translate-y-1 hover:shadow-[0_2px_0_hsl(8,75%,30%),0_4px_10px_rgba(0,0,0,0.5)] disabled:opacity-50 disabled:hover:translate-y-0"
          >
            <Play className="w-6 h-6 mr-3" />
            {canStart ? 'START GAME' : !teamsEven ? 'TEAMS MUST BE EVEN' : 'WAITING FOR POSSES'}
          </Button>
        </div>
      )}

      {!isHost && (
        <div className="relative z-10 mt-6 text-center">
          <p className="font-western text-sand/60 text-sm">
            {myTeam || amDeputy ? 'Waiting for host to start...' : 'Pick your posse!'}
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