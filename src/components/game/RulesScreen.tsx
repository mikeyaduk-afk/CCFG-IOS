import { Button } from '@/components/ui/button';
import { ArrowLeft, Play } from 'lucide-react';

interface RulesScreenProps {
  onBack: () => void;
  onPlay: () => void;
}

export function RulesScreen({ onBack, onPlay }: RulesScreenProps) {
  return (
    <div className="min-h-screen bg-background flex flex-col p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <Button
          variant="ghost"
          size="icon"
          onClick={onBack}
          className="text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="w-6 h-6" />
        </Button>
        <h1 className="font-western text-2xl text-gold">HOW TO PLAY</h1>
        <div className="w-10" />
      </div>

      {/* Rules Content */}
      <div className="flex-1 overflow-y-auto space-y-6 max-w-lg mx-auto">
        {/* Goal */}
        <section className="bg-card rounded-lg p-4 border border-border">
          <h2 className="font-western text-xl text-primary mb-2">🎯 GOAL</h2>
          <p className="text-foreground leading-relaxed">
            Be the first cowboy to flip cards across the board to the other side!
          </p>
        </section>

        {/* How to Play */}
        <section className="bg-card rounded-lg p-4 border border-border">
          <h2 className="font-western text-xl text-primary mb-2">🃏 GAMEPLAY</h2>
          <ul className="text-foreground space-y-2 leading-relaxed">
            <li>• Sit on opposite ends of the phone</li>
            <li>• Take turns flipping cards to make a path</li>
            <li>• You can only move forward or sideways</li>
            <li>• Highlighted cards show your valid moves</li>
          </ul>
        </section>

        {/* Card Types */}
        <section className="bg-card rounded-lg p-4 border border-border">
          <h2 className="font-western text-xl text-primary mb-2">🎴 CARDS</h2>
          <ul className="text-foreground space-y-2 leading-relaxed">
            <li><span className="text-gold font-bold">Pathway:</span> Keep moving!</li>
            <li><span className="text-accent font-bold">Sheriff:</span> Your turn ends</li>
            <li><span className="text-gold font-bold">Action Cards:</span> Do the action fast!</li>
          </ul>
        </section>

        {/* Actions */}
        <section className="bg-card rounded-lg p-4 border border-border">
          <h2 className="font-western text-xl text-primary mb-2">⚡ ACTIONS</h2>
          <p className="text-foreground mb-3">When an action card appears, both players race to do it:</p>
          <ul className="text-foreground space-y-1 leading-relaxed">
            <li>• <span className="font-bold">DRAW!</span> - Make finger guns</li>
            <li>• <span className="font-bold">DRINK!</span> - Pretend to drink</li>
            <li>• <span className="font-bold">STICK 'EM UP!</span> - Hands in the air</li>
            <li>• <span className="font-bold">LASSO!</span> - Swing a rope</li>
            <li>• <span className="font-bold">RIDE!</span> - Ride a horse</li>
          </ul>
        </section>

        {/* Winning Actions */}
        <section className="bg-card rounded-lg p-4 border border-border">
          <h2 className="font-western text-xl text-primary mb-2">🏆 WINNING ACTIONS</h2>
          <p className="text-foreground leading-relaxed mb-2">
            The player who does the action <span className="text-gold font-bold">FIRST</span> taps their side of the screen to continue!
          </p>
          <p className="text-accent font-bold leading-relaxed">
            If you're LAST or do the WRONG action, you lose that round!
          </p>
        </section>

        {/* Victory */}
        <section className="bg-card rounded-lg p-4 border border-border">
          <h2 className="font-western text-xl text-primary mb-2">🤠 VICTORY</h2>
          <p className="text-foreground leading-relaxed">
            First to reach the other end of the board wins the game!
          </p>
        </section>
      </div>

      {/* Play Button */}
      <div className="mt-6">
        <Button
          onClick={onPlay}
          size="lg"
          className="w-full font-western text-xl py-6 bg-primary hover:bg-primary/90 text-primary-foreground"
        >
          <Play className="w-6 h-6 mr-3" />
          LET'S PLAY!
        </Button>
      </div>
    </div>
  );
}
