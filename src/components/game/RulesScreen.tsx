import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Play, Presentation, ZoomIn } from 'lucide-react';
import drawCard from '@/assets/cards/small/draw.png';
import drinkCard from '@/assets/cards/small/drink.png';
import stickemCard from '@/assets/cards/small/stickem.png';
import lassoCard from '@/assets/cards/small/lasso.png';
import rideCard from '@/assets/cards/small/ride.png';
import sheriffCard from '@/assets/cards/small/sheriff.png';
import pathwayCard from '@/assets/cards/small/pathway.png';
import { useSoundEffects } from '@/hooks/useSoundEffects';
import { CardExplainer } from './CardExplainer';

interface RulesScreenProps {
  onBack: () => void;
  onPlay: () => void;
  isFromGame?: boolean;
}

export function RulesScreen({
  onBack,
  onPlay,
  isFromGame = false
}: RulesScreenProps) {
  const { playSound } = useSoundEffects();
  const [showCardExplainer, setShowCardExplainer] = useState(false);

  const handleBack = () => {
    playSound('menu');
    onBack();
  };

  const handlePlay = () => {
    playSound('menu');
    onPlay();
  };

  const handleOpenCardExplainer = () => {
    playSound('menu');
    setShowCardExplainer(true);
  };

  if (showCardExplainer) {
    return <CardExplainer onClose={() => setShowCardExplainer(false)} />;
  }

  return (
    <div className="h-full w-full fixed inset-0 bg-gradient-to-b from-[hsl(25,40%,12%)] via-background to-[hsl(20,45%,14%)] flex flex-col relative" style={{ overscrollBehavior: 'none', overflow: 'hidden' }}>
      {/* Background vignette */}
      <div className="absolute inset-0 pointer-events-none" style={{
        background: 'radial-gradient(ellipse at center, transparent 30%, rgba(0, 0, 0, 0.5) 100%)'
      }} />
      
      {/* Lighter overlay for readability */}
      <div className="absolute inset-0 bg-gradient-to-b from-[hsl(35,50%,20%,0.15)] via-transparent to-[hsl(30,50%,18%,0.15)] pointer-events-none" />
      
      {/* Content wrapper */}
      <div className="relative z-10 flex flex-col h-full">
        {/* Header - Fixed */}
        <div className="p-6 md:p-8 pb-2 shrink-0">
          <button
            onClick={handleBack}
            className="flex items-center gap-1 md:gap-2 text-sand/70 hover:text-gold transition-colors font-western mb-3 md:mb-4"
          >
            <ArrowLeft className="w-5 h-5 md:w-6 md:h-6" />
            <span className="text-sm md:text-base">Back</span>
          </button>
          <h1 
            className="font-title text-2xl md:text-5xl text-gold tracking-wider text-center"
            style={{ textShadow: '0 0 20px hsl(38 100% 50% / 0.4), 0 4px 8px rgba(0,0,0,0.8)' }}
          >
            HOW TO PLAY
          </h1>
        </div>

        {/* Scrollable Area */}
        <div className="flex-1 overflow-y-auto px-6 space-y-6 pb-32" style={{ WebkitOverflowScrolling: 'touch', overscrollBehavior: 'contain' }}>
          <div className="max-w-lg mx-auto py-2 space-y-6">
            {/* Card Explainer Button */}
            <button
              onClick={handleOpenCardExplainer}
              className="w-full p-4 md:p-6 rounded-xl border-2 border-gold bg-gradient-to-r from-gold/20 to-gold/10 hover:from-gold/30 hover:to-gold/20 transition-all hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-gold/10"
            >
              <div className="flex items-center justify-center gap-3 md:gap-4">
                <Presentation className="w-6 h-6 md:w-8 md:h-8 text-gold" />
                <div className="text-left">
                  <span className="font-western text-xl md:text-3xl text-gold block">Show Cards to Friends</span>
                  <span className="text-sm md:text-lg text-sand/70">Fullscreen cards to explain the game</span>
                </div>
              </div>
            </button>

            {/* Goal */}
            <section className="bg-card/90 backdrop-blur-sm rounded-lg p-4 md:p-6 border border-border">
              <h2 className="font-western text-xl md:text-3xl text-primary mb-2 md:mb-3">🎯 GOAL</h2>
              <p className="text-white md:text-xl leading-relaxed">
                Be the first posse to reach the other posse's hideout
              </p>
            </section>

            {/* How to Play */}
            <section className="bg-card/90 backdrop-blur-sm rounded-lg p-4 md:p-6 border border-border">
              <h2 className="font-western text-xl md:text-3xl text-primary mb-2 md:mb-3">🃏 GAMEPLAY</h2>
              <div className="flex gap-2 md:gap-4">
                <ul className="text-white md:text-xl space-y-2 md:space-y-3 leading-relaxed flex-1">
                  <li>• Sit on opposite ends of the phone</li>
                  <li>• Take turns flipping cards to make a path</li>
                  <li>• You can only move forward or sideways</li>
                  <li>• Highlighted cards show where you can go next</li>
                </ul>
                <div className="flex flex-col items-center gap-1 shrink-0">
                  <div className="flex items-center gap-1">
                    <span className="text-xs text-blue-400 font-western">BLUE POSSE</span>
                    <span className="text-blue-400 text-2xl">🤠</span>
                  </div>
                  <div className="w-[68px] h-[116px] rounded-xl border-2 border-sand/50 bg-background/50 flex items-center justify-center relative">
                    <div className="absolute top-2 left-1/2 -translate-x-1/2 w-6 h-1.5 bg-sand/30 rounded-full" />
                    <span className="text-sand/40 text-[9px] font-western tracking-wider">PHONE</span>
                    <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-5 h-5 border border-sand/30 rounded-full" />
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="text-red-400 text-2xl">🤠</span>
                    <span className="text-xs text-red-400 font-western">RED POSSE</span>
                  </div>
                </div>
              </div>
            </section>

            {/* Card Types */}
            <section className="bg-card/90 backdrop-blur-sm rounded-lg p-4 md:p-6 border border-border">
              <h2 className="font-western text-xl md:text-3xl text-primary mb-3 md:mb-4">🎴 CARDS</h2>
              <div className="space-y-4 md:space-y-6">
                <div className="flex items-center gap-4 md:gap-6">
                  <img src={pathwayCard} alt="Trail" className="w-20 h-28 md:w-28 md:h-40 rounded-md object-cover shrink-0 brightness-110" />
                  <div>
                    <span className="text-gold font-title text-lg md:text-2xl drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)]">TRAIL</span>
                    <p className="text-white/90 text-sm md:text-lg">Keep going! Your path continues.</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 md:gap-6">
                  <img src={sheriffCard} alt="Sheriff" className="w-20 h-28 md:w-28 md:h-40 rounded-md object-cover shrink-0 brightness-110" />
                  <div>
                    <span className="text-gold font-title text-lg md:text-2xl drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)]">SHERIFF</span>
                    <p className="text-white/90 text-sm md:text-lg">Your turn ends. The other posse begins their journey.</p>
                  </div>
                </div>
              </div>
            </section>

            {/* Action Cards */}
            <section className="bg-card/90 backdrop-blur-sm rounded-lg p-4 md:p-6 border border-border">
              <h2 className="font-western text-xl md:text-3xl text-primary mb-3 md:mb-4">⚡ ACTION CARDS</h2>
              <p className="text-white md:text-xl mb-4 md:mb-5">When these appear, both players race to do the action first!</p>
              <div className="space-y-4 md:space-y-6">
                <div className="flex items-center gap-4 md:gap-6">
                  <img src={drawCard} alt="Draw" className="w-20 h-28 md:w-28 md:h-40 rounded-md object-cover shrink-0 brightness-110" />
                  <div>
                    <span className="font-title text-lg md:text-2xl text-action-draw drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)]">DRAW!</span>
                    <p className="text-white/90 text-sm md:text-lg">Make finger guns!</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 md:gap-6">
                  <img src={drinkCard} alt="Drink" className="w-20 h-28 md:w-28 md:h-40 rounded-md object-cover shrink-0 brightness-110" />
                  <div>
                    <span className="font-title text-lg md:text-2xl text-action-drink drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)]">DRINK!</span>
                    <p className="text-white/90 text-sm md:text-base">Take a drink or pretend to drink!</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 md:gap-6">
                  <img src={stickemCard} alt="Stick 'Em Up" className="w-20 h-28 md:w-28 md:h-40 rounded-md object-cover shrink-0 brightness-110" />
                  <div>
                    <span className="font-title text-lg md:text-2xl text-action-stickem drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)]">STICK 'EM UP!</span>
                    <p className="text-white/90 text-sm md:text-base">Hands in the air!</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 md:gap-6">
                  <img src={lassoCard} alt="Lasso" className="w-20 h-28 md:w-28 md:h-40 rounded-md object-cover shrink-0 brightness-110" />
                  <div>
                    <span className="font-title text-lg md:text-2xl text-action-lasso drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)]">LASSO!</span>
                    <p className="text-white/90 text-sm md:text-base">Swing a rope!</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 md:gap-6">
                  <img src={rideCard} alt="Ride" className="w-20 h-28 md:w-28 md:h-40 rounded-md object-cover shrink-0 brightness-110" />
                  <div>
                    <span className="font-title text-lg md:text-2xl text-action-ride drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)]">RIDE!</span>
                    <p className="text-white/90 text-sm md:text-base">Ride a horse!</p>
                  </div>
                </div>
              </div>
            </section>

            {/* Winning Actions */}
            <section className="bg-card/90 backdrop-blur-sm rounded-lg p-4 md:p-6 border border-border">
              <h2 className="font-western text-xl md:text-3xl text-primary mb-2 md:mb-3">🏆 WINNING ACTIONS</h2>
              <p className="text-white md:text-xl leading-relaxed mb-2 md:mb-3">
                The posse who does the action <span className="text-gold font-bold">QUICKEST</span> wins!
              </p>
              <p className="font-bold md:text-lg leading-relaxed text-red-400">If your posse has the SLOWEST player to do the action or your posse does the WRONG action, you lose that action card.</p>
            </section>

            {/* Victory */}
            <section className="bg-card/90 backdrop-blur-sm rounded-lg p-4 md:p-6 border border-border">
              <h2 className="font-western text-xl md:text-3xl text-primary mb-2 md:mb-3">🤠 VICTORY</h2>
              <p className="text-white md:text-xl leading-relaxed">First posse to reach the other end of the phone wins the game!</p>
            </section>

            {/* Deputy - Optional */}
            <section className="bg-card/90 backdrop-blur-sm rounded-lg p-4 md:p-6 border border-border">
              <h2 className="font-western text-xl md:text-3xl text-primary mb-2 md:mb-3">⭐ DEPUTY (OPTIONAL)</h2>
              <p className="text-white md:text-xl leading-relaxed">
                Got an odd number of players? Appoint a <span className="text-gold font-bold">Deputy</span>! The Deputy's job is to judge which posse won each action card.
              </p>
            </section>

            {/* Zoom Tip */}
            <section className="bg-card/90 backdrop-blur-sm rounded-lg p-4 md:p-6 border border-border mb-4">
              <h2 className="font-western text-xl md:text-3xl text-primary mb-2 md:mb-3">🔍 CAN'T SEE THE BOARD?</h2>
              <div className="flex items-start gap-3 md:gap-4">
                <div className="shrink-0 p-2 md:p-3 bg-card rounded-lg border border-gold/30">
                  <ZoomIn className="w-6 h-6 md:w-8 md:h-8 text-gold" />
                </div>
                <p className="text-white md:text-xl leading-relaxed">
                  Tap the <span className="text-gold font-bold">Zoom</span> button at the bottom of the game screen to adjust the board size.
                </p>
              </div>
            </section>
          </div>
        </div>

        {/* Play Button - Fixed at bottom with background blur */}
        <div className="fixed bottom-0 left-0 right-0 p-6 md:p-8 bg-background/80 backdrop-blur-md border-t border-gold/20 shadow-[0_-10px_30px_rgba(0,0,0,0.5)] z-30">
          <div className="max-w-lg md:max-w-xl mx-auto">
            <Button onClick={handlePlay} size="lg" className="w-full font-western text-xl md:text-3xl py-8 md:py-10 bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/30 border-2 border-gold/20 transition-all hover:scale-[1.02] active:scale-[0.98]">
              <Play className="w-6 h-6 md:w-8 md:h-8 mr-3" />
              {isFromGame ? 'RESUME GAME' : "LET'S PLAY!"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
