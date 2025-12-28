import { useState, memo } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Users, Crown, Star, ArrowLeftRight } from 'lucide-react';
import { GamePlayer } from '@/types/multiplayer';
import { useSoundEffects } from '@/hooks/useSoundEffects';

interface HostControlsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  players: GamePlayer[];
  onUpdatePlayerTeam: (playerRecordId: string, team: 1 | 2 | null) => void;
  onSetDeputy: (playerRecordId: string) => void;
  onApplyChanges: () => void;
}

export const HostControlsModal = memo(function HostControlsModal({
  open,
  onOpenChange,
  players,
  onUpdatePlayerTeam,
  onSetDeputy,
  onApplyChanges,
}: HostControlsModalProps) {
  const { playSound } = useSoundEffects();

  const team1Players = players.filter(p => p.team === 1);
  const team2Players = players.filter(p => p.team === 2);
  const deputy = players.find(p => p.is_deputy);

  const handleTeamChange = (playerRecordId: string, newTeam: 1 | 2) => {
    playSound('selectmode');
    onUpdatePlayerTeam(playerRecordId, newTeam);
  };

  const handleSetDeputy = (playerRecordId: string) => {
    playSound('selectmode');
    onSetDeputy(playerRecordId);
  };

  const handleApply = () => {
    playSound('menu');
    onApplyChanges();
    onOpenChange(false);
  };

  const PlayerRow = ({ player }: { player: GamePlayer }) => (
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
      {player.is_deputy && <Star className="w-4 h-4 text-yellow-400" />}
      
      {/* Posse swap button */}
      {!player.is_deputy && player.team && (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => handleTeamChange(player.id, player.team === 1 ? 2 : 1)}
          className="text-sand/50 hover:text-gold p-1 h-7"
          title="Swap posse"
        >
          <ArrowLeftRight className="w-4 h-4" />
        </Button>
      )}
      
      {/* Make deputy button (only if not already deputy and not on a team with 1 player) */}
      {!player.is_deputy && !player.is_host && (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => handleSetDeputy(player.id)}
          className="text-sand/50 hover:text-yellow-400 p-1 h-7"
          title="Make deputy"
        >
          <Star className="w-4 h-4" />
        </Button>
      )}
    </div>
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md max-h-[85vh] overflow-y-auto bg-gradient-to-b from-card to-background border-gold/30">
        <DialogHeader>
          <DialogTitle className="font-western text-2xl text-gold text-center">
            Posse Management
          </DialogTitle>
        </DialogHeader>

        <p className="text-sand/70 text-sm text-center mb-4">
          Tap the arrows to swap posses, or the star to make someone deputy
        </p>

        {/* Current Deputy */}
        {deputy && (
          <div className="mb-4 p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
            <div className="flex items-center gap-2">
              <Star className="w-5 h-5 text-yellow-400" />
              <span className="font-western text-yellow-400 text-sm">Deputy:</span>
              <span className="font-western text-sand text-sm">{deputy.player_name}</span>
            </div>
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
