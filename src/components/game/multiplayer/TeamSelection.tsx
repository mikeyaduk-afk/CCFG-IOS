import { memo, useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Users, Play, Crown, Star, ArrowLeft, Info, X } from 'lucide-react';
import { GamePlayer, GameRoom } from '@/types/multiplayer';
import { useSoundEffects } from '@/hooks/useSoundEffects';
interface TeamSelectionProps {
  room: GameRoom;
  players: GamePlayer[];
  currentPlayerId: string;
  isHost: boolean;
  onSelectTeam: (team: 1 | 2 | 'deputy') => void;
  onStartGame: () => void;
  onBackToLobby: () => void;
}

export const TeamSelection = memo(function TeamSelection({
  room,
  players,
  currentPlayerId,
  isHost,
  onSelectTeam,
  onStartGame,
  onBackToLobby,
}: TeamSelectionProps) {
  const { playSound } = useSoundEffects();
  const [showDeputyInfo, setShowDeputyInfo] = useState(false);
  
  const currentPlayer = players.find(p => p.player_id === currentPlayerId);
  const myTeam = currentPlayer?.team;
  const amDeputy = currentPlayer?.is_deputy;
  
  const team1Players = players.filter(p => p.team === 1);
  const team2Players = players.filter(p => p.team === 2);
  const deputies = players.filter(p => p.is_deputy);
  const unassignedPlayers = players.filter(p => p.team === null && !p.is_deputy);
  const hasDeputy = deputies.length > 0;
  const canBeDeputy = !hasDeputy || amDeputy; // Can only be deputy if no one else is, or you already are
  
  // Check if teams are valid for starting
  const { canStart, startMessage, needsDeputy } = useMemo(() => {
    const allAssigned = unassignedPlayers.length === 0;
    const teamsEven = team1Players.length === team2Players.length;
    const hasPlayers = team1Players.length > 0 && team2Players.length > 0;
    const totalTeamPlayers = team1Players.length + team2Players.length;
    
    // Check if teams are uneven and a deputy could fix it
    const teamsUneven = team1Players.length !== team2Players.length;
    const needsDeputyToBalance = teamsUneven && !hasDeputy && allAssigned;
    
    // Special case: 2 players can't be on same team
    if (players.length === 2 && (team1Players.length === 2 || team2Players.length === 2)) {
      return { canStart: false, startMessage: 'TEAMS MUST BE 1v1', needsDeputy: false };
    }
    
    if (!allAssigned) {
      return { canStart: false, startMessage: 'WAITING FOR PLAYERS', needsDeputy: false };
    }
    
    if (!hasPlayers) {
      return { canStart: false, startMessage: 'NEED PLAYERS ON EACH TEAM', needsDeputy: false };
    }
    
    if (!teamsEven) {
      return { canStart: false, startMessage: 'TEAMS MUST BE EVEN', needsDeputy: !hasDeputy };
    }
    
    return { canStart: true, startMessage: 'START GAME', needsDeputy: false };
  }, [unassignedPlayers.length, team1Players.length, team2Players.length, players.length, hasDeputy]);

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
    onBackToLobby();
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
      {player.player_id === currentPlayerId && <Star className="w-4 h-4 text-primary" />}
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-b from-[hsl(25,50%,5%)] via-background to-[hsl(15,60%,8%)] flex flex-col p-4 relative overflow-hidden animate-[fade-in_0.4s_ease-out]">
      {/* Background overlays */}
      <div className="absolute inset-0 bg-gradient-to-t from-[hsl(5,80%,15%,0.3)] via-transparent to-[hsl(35,80%,20%,0.2)] pointer-events-none" />
      
      {/* Header with back button */}
      <div className="relative z-10 flex items-center mb-4">
        {isHost && (
          <Button
            variant="ghost"
            onClick={handleBack}
            className="text-sand/70 hover:text-gold font-western"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Lobby
          </Button>
        )}
      </div>

      {/* Title */}
      <div className="relative z-10 text-center mb-4">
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

      {/* Uneven teams warning */}
      {needsDeputy && (
        <div className="relative z-10 mb-4 p-3 bg-red-500/20 border border-red-500/40 rounded-lg text-center animate-pulse">
          <p className="font-western text-red-400 text-sm">
            ⚠️ Teams are uneven! One player must become the Deputy to balance the game.
          </p>
        </div>
      )}

      {/* Team selection buttons (show if not assigned) */}
      {!myTeam && !amDeputy && (
        <>
          {/* Join a Posse section */}
          <div className="relative z-10 mb-3">
            <p className="font-western text-sand/70 text-xs mb-2 text-center">JOIN A POSSE</p>
            <div className="flex gap-3">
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
          </div>

          {/* Deputy section - separate category */}
          <div className="relative z-10 mb-4">
            <div className="flex items-center justify-center gap-2 mb-2">
              <p className="font-western text-sand/70 text-xs">OR BE THE JUDGE</p>
              <button
                onClick={() => {
                  playSound('menu');
                  setShowDeputyInfo(true);
                }}
                className="text-yellow-400/70 hover:text-yellow-400 transition-colors"
                aria-label="What is the Deputy?"
              >
                <Info className="w-4 h-4" />
              </button>
            </div>
            <Button
              onClick={() => handleTeamSelect('deputy')}
              variant="outline"
              disabled={!canBeDeputy}
              className={`w-full font-western text-yellow-400 border-2 border-yellow-500/60 ${canBeDeputy ? 'bg-yellow-500/10 hover:bg-yellow-500/20' : 'bg-yellow-500/5 opacity-50 cursor-not-allowed'}`}
            >
              <Star className="w-4 h-4 mr-2" />
              {hasDeputy ? 'Deputy Taken' : 'Be the Deputy'}
            </Button>
          </div>
        </>
      )}

      {/* Deputy Info Modal */}
      {showDeputyInfo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 animate-[fade-in_0.2s_ease-out]">
          <div className="bg-gradient-to-b from-[hsl(25,40%,12%)] to-[hsl(20,50%,8%)] border-2 border-yellow-500/40 rounded-xl p-6 max-w-sm w-full shadow-[0_0_40px_hsl(45,80%,50%,0.2)]">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Star className="w-5 h-5 text-yellow-400" />
                <h3 className="font-title text-xl text-yellow-400">The Deputy</h3>
              </div>
              <button
                onClick={() => {
                  playSound('menu');
                  setShowDeputyInfo(false);
                }}
                className="text-sand/60 hover:text-sand transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3 font-western text-sand/90 text-sm">
              <p>
                The Deputy is the <span className="text-yellow-400">impartial judge</span> of the game. They don't belong to any posse!
              </p>
              <p>
                When an <span className="text-primary">action card</span> is revealed, both posses race to complete the action first. The Deputy watches and decides which posse wins the round.
              </p>
              <p>
                The Deputy's word is <span className="text-gold">final</span> - no arguments, partner!
              </p>
            </div>
            <Button
              onClick={() => {
                playSound('menu');
                setShowDeputyInfo(false);
              }}
              className="w-full mt-4 font-western bg-yellow-500/20 text-yellow-400 border border-yellow-500/40 hover:bg-yellow-500/30"
            >
              Got it!
            </Button>
          </div>
        </div>
      )}

      {/* Already assigned - allow changing */}
      {(myTeam || amDeputy) && (
        <div className="relative z-10 mb-4 p-3 bg-card/40 border border-border rounded-lg">
          <p className="font-western text-sand/70 text-sm text-center mb-3">
            Want to switch?
          </p>
          <div className="flex gap-2">
            <Button
              onClick={() => handleTeamSelect(1)}
              variant="outline"
              size="sm"
              disabled={myTeam === 1}
              className={`flex-1 font-western text-sm border-blue-500/60 text-blue-400 ${myTeam === 1 ? 'bg-blue-500/40 opacity-100' : 'bg-blue-500/10 hover:bg-blue-500/20'}`}
            >
              Posse 1
            </Button>
            <Button
              onClick={() => handleTeamSelect(2)}
              variant="outline"
              size="sm"
              disabled={myTeam === 2}
              className={`flex-1 font-western text-sm border-red-500/60 text-red-400 ${myTeam === 2 ? 'bg-red-500/40 opacity-100' : 'bg-red-500/10 hover:bg-red-500/20'}`}
            >
              Posse 2
            </Button>
          </div>
          <Button
            onClick={() => handleTeamSelect('deputy')}
            variant="outline"
            size="sm"
            disabled={!canBeDeputy}
            className={`w-full mt-2 font-western text-sm border-yellow-500/60 text-yellow-400 ${canBeDeputy ? 'bg-yellow-500/10 hover:bg-yellow-500/20' : 'bg-yellow-500/5 opacity-50'}`}
          >
            <Star className="w-3 h-3 mr-1" />
            {amDeputy ? 'You are Deputy' : hasDeputy ? 'Deputy Taken' : 'Become Deputy'}
          </Button>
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

      {/* Deputies section - shown separately from posses */}
      {deputies.length > 0 && (
        <div className="relative z-10 mt-4 p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
          <div className="flex items-center gap-2 mb-2">
            <Star className="w-4 h-4 text-yellow-400" />
            <span className="font-western text-yellow-400 text-sm">Deputy (Judge)</span>
            <button
              onClick={() => {
                playSound('menu');
                setShowDeputyInfo(true);
              }}
              className="text-yellow-400/50 hover:text-yellow-400 transition-colors ml-1"
              aria-label="What is the Deputy?"
            >
              <Info className="w-3 h-3" />
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {deputies.map(player => (
              <span key={player.id} className="font-western text-sand text-sm px-2 py-1 bg-card/40 rounded">
                {player.player_name}
                {player.is_host && <Crown className="w-3 h-3 text-gold inline ml-1" />}
              </span>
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
            {startMessage}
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
