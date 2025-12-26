import { Button } from '@/components/ui/button';
import { ArrowLeft, Play } from 'lucide-react';

import drawCard from '@/assets/cards/draw.jpg';
import drinkCard from '@/assets/cards/drink.jpg';
import stickemCard from '@/assets/cards/stickem.jpg';
import lassoCard from '@/assets/cards/lasso.jpg';
import rideCard from '@/assets/cards/ride.jpg';
import sheriffCard from '@/assets/cards/sheriff.jpg';
import pathwayCard from '@/assets/cards/pathway.jpg';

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
          <h2 className="font-western text-xl text-primary mb-3">🎴 CARDS</h2>
          <div className="space-y-4">
            {/* Pathway Card */}
            <div className="flex items-center gap-4">
              <img 
                src={pathwayCard} 
                alt="Pathway" 
                className="w-16 h-24 rounded-md object-cover border-2 border-border shrink-0"
              />
              <div>
                <span className="text-green-500 font-bold text-lg">Pathway</span>
                <p className="text-foreground/80 text-sm">Keep moving! Your turn continues.</p>
              </div>
            </div>
            
            {/* Sheriff Card */}
            <div className="flex items-center gap-4">
              <img 
                src={sheriffCard} 
                alt="Sheriff" 
                className="w-16 h-24 rounded-md object-cover border-2 border-border shrink-0"
              />
              <div>
                <span className="text-accent font-bold text-lg">Sheriff</span>
                <p className="text-foreground/80 text-sm">Your turn ends. The other player goes next.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Action Cards */}
        <section className="bg-card rounded-lg p-4 border border-border">
          <h2 className="font-western text-xl text-primary mb-3">⚡ ACTION CARDS</h2>
          <p className="text-foreground mb-4">When these appear, both players race to do the action first!</p>
          
          <div className="space-y-4">
            {/* Draw */}
            <div className="flex items-center gap-4">
              <img 
                src={drawCard} 
                alt="Draw" 
                className="w-16 h-24 rounded-md object-cover border-2 border-border shrink-0"
              />
              <div>
                <span className="text-gold font-bold text-lg">DRAW!</span>
                <p className="text-foreground/80 text-sm">Make finger guns!</p>
              </div>
            </div>

            {/* Drink */}
            <div className="flex items-center gap-4">
              <img 
                src={drinkCard} 
                alt="Drink" 
                className="w-16 h-24 rounded-md object-cover border-2 border-border shrink-0"
              />
              <div>
                <span className="text-gold font-bold text-lg">DRINK!</span>
                <p className="text-foreground/80 text-sm">Pretend to drink!</p>
              </div>
            </div>

            {/* Stick 'Em Up */}
            <div className="flex items-center gap-4">
              <img 
                src={stickemCard} 
                alt="Stick 'Em Up" 
                className="w-16 h-24 rounded-md object-cover border-2 border-border shrink-0"
              />
              <div>
                <span className="text-gold font-bold text-lg">STICK 'EM UP!</span>
                <p className="text-foreground/80 text-sm">Hands in the air!</p>
              </div>
            </div>

            {/* Lasso */}
            <div className="flex items-center gap-4">
              <img 
                src={lassoCard} 
                alt="Lasso" 
                className="w-16 h-24 rounded-md object-cover border-2 border-border shrink-0"
              />
              <div>
                <span className="text-gold font-bold text-lg">LASSO!</span>
                <p className="text-foreground/80 text-sm">Swing a rope!</p>
              </div>
            </div>

            {/* Ride */}
            <div className="flex items-center gap-4">
              <img 
                src={rideCard} 
                alt="Ride" 
                className="w-16 h-24 rounded-md object-cover border-2 border-border shrink-0"
              />
              <div>
                <span className="text-gold font-bold text-lg">RIDE!</span>
                <p className="text-foreground/80 text-sm">Ride a horse!</p>
              </div>
            </div>
          </div>
        </section>

        {/* Winning Actions */}
        <section className="bg-card rounded-lg p-4 border border-border">
          <h2 className="font-western text-xl text-primary mb-2">🏆 WINNING ACTIONS</h2>
          <p className="text-foreground leading-relaxed mb-2">
            The posse who does the action <span className="text-gold font-bold">QUICKEST</span> wins!
          </p>
          <p className="text-accent font-bold leading-relaxed">
            If your posse has the slowest player to do the action or your posse does the wrong action, you lose that round!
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
