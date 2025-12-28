import { useState, memo } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Users, Crown, Star, ArrowLeftRight, X, RefreshCw } from 'lucide-react';
import { GamePlayer } from '@/types/multiplayer';
import { useSoundEffects } from '@/hooks/useSoundEffects';

interface HostControlsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  players: GamePlayer[];
  onUpdatePlayerTeam: (playerRecordId: string, team: 1 | 2 | null) => void;
  onSetDeputy: (playerRecordId: string) => void;
  onSwapPlayers: (player1Id: string, player2Id: string) => void;
  onKickPlayer: (playerRecordId: string) => void;
  onApplyChanges: () => void;
  isGameInProgress: boolean;
}

export const HostControlsModal = memo(function HostControlsModal({
  open,
  onOpenChange,
  players,
  onUpdatePlayerTeam,
  onSetDeputy,
  onSwapPlayers,
  onKickPlayer,
  onApplyChanges,
  isGameInProgress,
}: HostControlsModalProps) {
  const { playSound } = useSoundEffects();
  const [selectedForSwap, setSelectedForSwap] = useState<string | null>(null);

  const team1Players = players.filter(p => p.team === 1);
  const team2Players = players.filter(p => p.team === 2);
  const deputies = players.filter(p => p.is_deputy);

  const handleSwapClick = (playerId: string) => {
    playSound('selectmode');
    if (selectedForSwap === null) {
      setSelectedForSwap(playerId);
    } else if (selectedForSwap === playerId) {
      setSelectedForSwap(null);
    } else {
      // Perform swap
      onSwapPlayers(selectedForSwap, playerId);
      setSelectedForSwap(null);
    }
  };

  const handleKick = (playerRecordId: string) => {
    playSound('menu');
    onKickPlayer(playerRecordId);
  };

  const handleApply = () => {
    playSound('menu');
    setSelectedForSwap(null);
    onApplyChanges();
    onOpenChange(false);
  };

  const PlayerRow = ({ player, showSwap = true }: { player: GamePlayer; showSwap?: boolean }) => {
    const isSelectedForSwap = selectedForSwap === player.id;
    
    return (
      <div className={`flex items-center gap-2 p-2 rounded-lg transition-all ${
        isSelectedForSwap ? 'bg-primary/20 border border-primary/50' : 'bg-card/40'
      }`}>
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-gold/30 to-primary/30 flex items-center justify-center">
          <span className="font-western text-sm text-gold">
            {player.player_name.charAt(0).toUpperCase()}
          </span>
        </div>
        <span className="font-western text-sand text-sm flex-1 truncate">
          {player.player_name}
        </span>
        {player.is_host && <Crown className="w-4 h-4 text-gold" />}
        {player.is_deputy && <Star className="w-4 h-4 text-yellow-400" />}
        
        {/* Swap button - only for team players during game */}
        {showSwap && !player.is_deputy && player.team && isGameInProgress && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleSwapClick(player.id)}
            className={`p-1 h-7 ${isSelectedForSwap ? 'text-primary' : 'text-sand/50 hover:text-gold'}`}
            title={isSelectedForSwap ? 'Cancel swap' : selectedForSwap ? 'Swap with this player' : 'Select to swap'}
          >
            <RefreshCw className="w-4 h-4" />
          </Button>
        )}
        
        {/* Kick button - always available for non-hosts */}
        {!player.is_host && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleKick(player.id)}
            className="text-sand/50 hover:text-red-400 p-1 h-7"
            title="Kick player"
          >
            <X className="w-4 h-4" />
          </Button>
        )}
      </div>
    );
  };

  return (
    <Dialog open={open} onOpenChange={(open) => {
      if (!open) setSelectedForSwap(null);
      onOpenChange(open);
    }}>
      <DialogContent className="max-w-md max-h-[85vh] overflow-y-auto bg-gradient-to-b from-card to-background border-gold/30">
        <DialogHeader>
          <DialogTitle className="font-western text-2xl text-gold text-center">
            Posse Management
          </DialogTitle>
        </DialogHeader>

        {isGameInProgress ? (
          <p className="text-sand/70 text-sm text-center mb-4">
            Tap <RefreshCw className="w-3 h-3 inline" /> on two players to swap their teams
          </p>
        ) : (
          <p className="text-sand/70 text-sm text-center mb-4">
            Manage players and kick if needed
          </p>
        )}

        {selectedForSwap && (
          <div className="mb-4 p-3 bg-primary/10 border border-primary/30 rounded-lg text-center">
            <p className="font-western text-primary text-sm">
              Select another player to swap with
            </p>
          </div>
        )}

        {/* Deputies */}
        {deputies.length > 0 && (
          <div className="mb-4 p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <Star className="w-5 h-5 text-yellow-400" />
              <span className="font-western text-yellow-400 text-sm">Deputies</span>
            </div>
            <div className="space-y-2">
              {deputies.map(player => (
                <PlayerRow key={player.id} player={player} showSwap={false} />
              ))}
            </div>
            {isGameInProgress && (
              <p className="text-yellow-400/60 text-xs mt-2 font-western">
                Deputy cannot be changed during game
              </p>
            )}
          </div>
        )}

        {/* Posses display */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          {/* Posse 1 */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <div className="w-3 h-3 rounded-full bg-blue-500" />
              <h3 className="font-western text-blue-400 text-sm">
                Posse 1 ({team1Players.length})
              </h3>
            </div>
            <div className="space-y-2">
              {team1Players.map(player => (
                <PlayerRow key={player.id} player={player} />
              ))}
              {team1Players.length === 0 && (
                <p className="text-sand/40 text-xs text-center py-2">Empty</p>
              )}
            </div>
          </div>

          {/* Posse 2 */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <div className="w-3 h-3 rounded-full bg-red-500" />
              <h3 className="font-western text-red-400 text-sm">
                Posse 2 ({team2Players.length})
              </h3>
            </div>
            <div className="space-y-2">
              {team2Players.map(player => (
                <PlayerRow key={player.id} player={player} />
              ))}
              {team2Players.length === 0 && (
                <p className="text-sand/40 text-xs text-center py-2">Empty</p>
              )}
            </div>
          </div>
        </div>

        <Button
          onClick={handleApply}
          className="w-full font-western text-lg py-6 bg-gradient-to-b from-primary to-rust text-primary-foreground border-t border-gold/30"
        >
          Done
        </Button>
      </DialogContent>
    </Dialog>
  );
});