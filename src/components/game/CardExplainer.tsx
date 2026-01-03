import { useState, memo } from 'react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { ChevronLeft, ChevronRight, X, Volume2 } from 'lucide-react';
import { useSoundEffects, SoundEffect } from '@/hooks/useSoundEffects';
import { cn } from '@/lib/utils';

// Import large card images
import drawCard from '@/assets/cards/draw.png';
import drinkCard from '@/assets/cards/drink.png';
import stickemCard from '@/assets/cards/stickem.png';
import lassoCard from '@/assets/cards/lasso.png';
import rideCard from '@/assets/cards/ride.png';
import sheriffCard from '@/assets/cards/sheriff.png';
import pathwayCard from '@/assets/cards/pathway.png';

interface CardExplainerProps {
  onClose: () => void;
}

interface CardInfo {
  id: string;
  type: 'pathway' | 'sheriff' | 'action';
  image: string;
  name: string;
  description: string;
  regularSound: SoundEffect;
  voiceSound: SoundEffect;
  color: string;
}

const cards: CardInfo[] = [
  {
    id: 'pathway',
    type: 'pathway',
    image: pathwayCard,
    name: 'Trail',
    description: 'Keep moving! Your turn continues.',
    regularSound: 'voice_pathway', // No regular sound for pathway, use voice
    voiceSound: 'voice_pathway',
    color: 'text-gold',
  },
  {
    id: 'sheriff',
    type: 'sheriff',
    image: sheriffCard,
    name: 'Sheriff',
    description: 'Your turn ends. The other posse goes next.',
    regularSound: 'sheriff',
    voiceSound: 'voice_sheriff',
    color: 'text-gold',
  },
  {
    id: 'draw',
    type: 'action',
    image: drawCard,
    name: 'Draw!',
    description: 'Make finger guns!',
    regularSound: 'draw',
    voiceSound: 'voice_draw',
    color: 'text-action-draw',
  },
  {
    id: 'drink',
    type: 'action',
    image: drinkCard,
    name: 'Drink!',
    description: 'Take a shot or pretend to drink!',
    regularSound: 'drink',
    voiceSound: 'voice_drink',
    color: 'text-action-drink',
  },
  {
    id: 'stickem',
    type: 'action',
    image: stickemCard,
    name: "Stick 'Em Up!",
    description: 'Hands in the air!',
    regularSound: 'stickem',
    voiceSound: 'voice_stickem',
    color: 'text-action-stickem',
  },
  {
    id: 'lasso',
    type: 'action',
    image: lassoCard,
    name: 'Lasso!',
    description: 'Swing a rope!',
    regularSound: 'lasso',
    voiceSound: 'voice_lasso',
    color: 'text-action-lasso',
  },
  {
    id: 'ride',
    type: 'action',
    image: rideCard,
    name: 'Ride!',
    description: 'Ride a horse!',
    regularSound: 'ride',
    voiceSound: 'voice_ride',
    color: 'text-action-ride',
  },
];

const getTypeInstruction = (type: 'pathway' | 'sheriff' | 'action') => {
  switch (type) {
    case 'pathway':
      return { prefix: 'Trail', instruction: 'keep going' };
    case 'sheriff':
      return { prefix: 'Sheriff', instruction: 'your turn is over' };
    case 'action':
      return { prefix: 'Action', instruction: 'do the action shown' };
  }
};

export const CardExplainer = memo(function CardExplainer({ onClose }: CardExplainerProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [useVoiceAudio, setUseVoiceAudio] = useState(false);
  const { playSound } = useSoundEffects();
  
  const currentCard = cards[currentIndex];
  const typeInfo = getTypeInstruction(currentCard.type);

  const goNext = () => {
    playSound('menu');
    setCurrentIndex((prev) => (prev + 1) % cards.length);
  };

  const goPrev = () => {
    playSound('menu');
    setCurrentIndex((prev) => (prev - 1 + cards.length) % cards.length);
  };

  const handleClose = () => {
    playSound('menu');
    onClose();
  };

  const playCardAudio = () => {
    const sound = useVoiceAudio ? currentCard.voiceSound : currentCard.regularSound;
    playSound(sound);
  };

  return (
    <div className="fixed inset-0 z-50 bg-gradient-to-b from-[hsl(25,50%,5%)] via-background to-[hsl(15,60%,8%)] flex flex-col animate-[fade-in_0.3s_ease-out] overflow-hidden" style={{ overscrollBehavior: 'none' }}>
      {/* Close button */}
      <div className="absolute top-4 right-4 z-10">
        <Button
          variant="ghost"
          size="icon"
          onClick={handleClose}
          className="text-sand/70 hover:text-gold"
        >
          <X className="w-6 h-6" />
        </Button>
      </div>

      {/* Top instruction */}
      <div className="pt-12 pb-4 px-6 text-center">
        <p className="text-sand/60 text-lg font-western mb-2">If you flip a...</p>
        <div className="flex items-center justify-center gap-2">
          <span className="text-gold font-western text-2xl">{typeInfo.prefix}</span>
          <span className="text-sand/80 text-xl">,</span>
          <span className="text-white text-xl">{typeInfo.instruction}</span>
        </div>
      </div>

      {/* Card display with navigation */}
      <div className="flex-1 flex items-center justify-center px-4 relative">
        {/* Left arrow - fixed position */}
        <button
          onClick={goPrev}
          className="absolute left-2 top-1/2 -translate-y-1/2 z-10 p-3 rounded-full bg-card/80 border border-border hover:bg-card hover:border-gold transition-all active:scale-95"
        >
          <ChevronLeft className="w-8 h-8 text-gold" />
        </button>

        {/* Card - scales based on viewport for showing to friends on tablets */}
        <div className="flex flex-col items-center justify-center flex-1">
          <img
            src={currentCard.image}
            alt={currentCard.name}
            className="w-[55vw] max-w-[280px] sm:w-[45vw] sm:max-w-[320px] md:w-[40vw] md:max-w-[380px] lg:w-[35vw] lg:max-w-[420px] aspect-[2/3] rounded-xl object-cover shadow-2xl shadow-black/50 border-4 border-gold/30"
          />
          {/* Audio button below card - fixed height container */}
          <div className="h-16 flex items-center justify-center mt-4">
            {(currentCard.id !== 'pathway' || useVoiceAudio) && (
              <button
                onClick={playCardAudio}
                className="bg-black/70 px-6 py-3 rounded-full flex items-center gap-2 hover:bg-black/90 transition-colors active:scale-95"
              >
                <Volume2 className="w-5 h-5 text-gold animate-pulse" />
                <span className="text-sm text-sand/80">Tap to hear</span>
              </button>
            )}
          </div>
        </div>

        {/* Right arrow - fixed position */}
        <button
          onClick={goNext}
          className="absolute right-2 top-1/2 -translate-y-1/2 z-10 p-3 rounded-full bg-card/80 border border-border hover:bg-card hover:border-gold transition-all active:scale-95"
        >
          <ChevronRight className="w-8 h-8 text-gold" />
        </button>
      </div>

      {/* Card indicator dots */}
      <div className="flex justify-center gap-2 py-3">
        {cards.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentIndex(index)}
            className={cn(
              "w-2.5 h-2.5 rounded-full transition-all",
              index === currentIndex 
                ? "bg-gold scale-125" 
                : "bg-sand/30 hover:bg-sand/50"
            )}
          />
        ))}
      </div>

      {/* Bottom info - fixed height container to prevent layout jumping */}
      <div className="pb-6 px-6 text-center space-y-3">
        {/* Fixed height container for card name/description */}
        <div className="h-20 flex flex-col items-center justify-center">
          {currentCard.type === 'action' && (
            <>
              <h2 className={cn("font-title text-3xl mb-1", currentCard.color)}>
                {currentCard.name}
              </h2>
              <p className="text-white/80 text-lg">{currentCard.description}</p>
            </>
          )}
        </div>

        {/* Audio description toggle */}
        <div className="flex items-center justify-center gap-3">
          <div 
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-lg border transition-all",
              useVoiceAudio 
                ? "border-gold bg-gold/10" 
                : "border-border bg-card/50"
            )}
          >
            <Checkbox
              id="voice-audio-explainer"
              checked={useVoiceAudio}
              onCheckedChange={(checked) => {
                const isChecked = checked === true;
                setUseVoiceAudio(isChecked);
                if (isChecked) {
                  playSound('howdy');
                }
              }}
              className="h-4 w-4 border-gold/50 data-[state=checked]:bg-gold data-[state=checked]:border-gold"
            />
            <label 
              htmlFor="voice-audio-explainer" 
              className="cursor-pointer text-sm text-sand/80 flex items-center gap-2"
            >
              <Volume2 className="w-4 h-4 text-gold" />
              Cowboy Audio Description
            </label>
          </div>
        </div>

        {/* Back to Rules button */}
        <div className="pt-4">
          <Button
            onClick={handleClose}
            className="w-full max-w-sm py-6 text-xl font-western bg-gold hover:bg-gold/90 text-background"
          >
            Back to Rules
          </Button>
        </div>
      </div>
    </div>
  );
});
