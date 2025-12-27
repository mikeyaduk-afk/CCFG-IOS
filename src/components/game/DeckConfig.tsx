import { useState, memo, useMemo } from 'react';
import { DeckConfig as DeckConfigType, DEFAULT_DECK_CONFIG, DRINKING_DECK_CONFIG, LAW_DECK_CONFIG, LUCK_DECK_CONFIG, GameMode } from '@/types/game';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { cn } from '@/lib/utils';
import { useSoundEffects } from '@/hooks/useSoundEffects';

import drawCard from '@/assets/cards/small/draw.png';
import drinkCard from '@/assets/cards/small/drink.png';
import stickemCard from '@/assets/cards/small/stickem.png';
import lassoCard from '@/assets/cards/small/lasso.png';
import rideCard from '@/assets/cards/small/ride.png';
import pathwayCard from '@/assets/cards/small/pathway.png';
import sheriffCard from '@/assets/cards/small/sheriff.png';

const cardImages: Record<string, string> = {
  draw: drawCard,
  drink: drinkCard,
  stickem: stickemCard,
  lasso: lassoCard,
  ride: rideCard,
  pathway: pathwayCard,
  sheriff: sheriffCard,
};

const cardLabels: Record<keyof DeckConfigType, string> = {
  pathway: 'Pathway',
  sheriff: 'Sheriff',
  draw: 'Draw!',
  drink: 'Drink!',
  stickem: "Stick 'em Up!",
  lasso: 'Lasso!',
  ride: "Ride 'em Cowboy!",
};

interface DeckConfigProps {
  onStartGame: (config: DeckConfigType, mode: GameMode) => void;
  onResumeGame?: () => void;
  hasActiveGame?: boolean;
}

interface GameModeOption {
  id: GameMode;
  name: string;
  description: string;
}

const gameModes: GameModeOption[] = [
  { id: 'classic', name: 'Classic', description: 'The original wild west showdown' },
  { id: 'drinking', name: 'Drinking', description: 'Double the drinking action!' },
  { id: 'law', name: 'I Am The Law', description: 'Double Sheriffs but everytime you flip one they get discarded' },
  { id: 'luck', name: 'Luck of the Draw', description: 'No actions except Draw!' },
  { id: 'custom', name: 'Custom', description: 'Build your own deck' },
];

const modeConfigs: Record<Exclude<GameMode, 'custom'>, DeckConfigType> = {
  classic: DEFAULT_DECK_CONFIG,
  drinking: DRINKING_DECK_CONFIG,
  law: LAW_DECK_CONFIG,
  luck: LUCK_DECK_CONFIG,
};

const CardCountDisplay = memo(function CardCountDisplay({ config, isDrinking = false }: { config: DeckConfigType; isDrinking?: boolean }) {
  const cardTypes: (keyof DeckConfigType)[] = isDrinking
    ? ['pathway', 'sheriff', 'drink', 'draw', 'stickem', 'lasso', 'ride']
    : ['pathway', 'sheriff', 'draw', 'drink', 'stickem', 'lasso', 'ride'];

  const nonZeroCards = cardTypes.filter(type => config[type] > 0);

  return (
    <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-border/50">
      {nonZeroCards.map(cardType => (
        <div key={cardType} className="flex items-center gap-1">
          <div className="w-6 h-8 rounded overflow-hidden">
            <img
              src={cardImages[cardType]}
              alt={cardType}
              className="w-full h-full object-cover"
              loading="eager"
              decoding="sync"
            />
          </div>
          <span className="text-xs font-western text-gold">{config[cardType]}</span>
        </div>
      ))}
    </div>
  );
});

// Memoized dust particles component
const DustParticles = memo(function DustParticles() {
  const particles = useMemo(() => 
    Array.from({ length: 10 }, (_, i) => ({
      id: i,
      top: `${Math.random() * 100}%`,
      left: `${Math.random() * 100}%`,
      duration: `${3 + Math.random() * 4}s`,
      delay: `${Math.random() * 2}s`,
    })), []
  );

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {particles.map((p) => (
        <div
          key={p.id}
          className="absolute w-1 h-1 bg-dust/30 rounded-full will-change-transform"
          style={{
            top: p.top,
            left: p.left,
            animation: `float ${p.duration} ease-in-out infinite`,
            animationDelay: p.delay,
          }}
        />
      ))}
    </div>
  );
});

export const DeckConfig = memo(function DeckConfig({ onStartGame, onResumeGame, hasActiveGame = false }: DeckConfigProps) {
  const [selectedMode, setSelectedMode] = useState<GameMode>('classic');
  const [customConfig, setCustomConfig] = useState<DeckConfigType>(DEFAULT_DECK_CONFIG);
  const { playSound } = useSoundEffects();

  const handleSelectMode = (mode: GameMode) => {
    playSound('selectmode');
    setSelectedMode(mode);
  };

  const handleStartGame = () => {
    playSound('startgame');
    onStartGame(getConfigForMode(), selectedMode);
  };

  const handleResumeGame = () => {
    playSound('menu');
    onResumeGame?.();
  };

  const getConfigForMode = (): DeckConfigType => {
    if (selectedMode === 'custom') {
      return customConfig;
    }
    return modeConfigs[selectedMode];
  };

  const totalCards = Object.values(getConfigForMode()).reduce((a, b) => a + b, 0);

  const updateConfig = (key: keyof DeckConfigType, value: number) => {
    setCustomConfig(prev => ({ ...prev, [key]: value }));
  };

  const resetToDefault = () => {
    setCustomConfig(DEFAULT_DECK_CONFIG);
  };

  const cardTypes: (keyof DeckConfigType)[] = [
    'pathway', 'sheriff', 'draw', 'drink', 'stickem', 'lasso', 'ride'
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-[hsl(25,50%,5%)] via-background to-[hsl(15,60%,8%)] flex flex-col items-center p-4 overflow-auto relative animate-[fade-in_0.4s_ease-out]">
      {/* Sunset overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-[hsl(5,70%,12%,0.2)] via-transparent to-[hsl(35,70%,15%,0.15)] pointer-events-none" />
      
      {/* Dust particles - memoized */}
      <DustParticles />

      <h1 
        className="font-western text-4xl sm:text-5xl text-gold mb-2 text-center relative z-10"
        style={{ textShadow: '0 0 20px hsl(38 100% 50% / 0.4), 0 4px 8px rgba(0,0,0,0.8)' }}
      >
        Choose Your Mode
      </h1>
      <p className="text-sand/70 mb-6 text-center relative z-10 font-western tracking-wide">Select how you want to play 🎴</p>

      {/* Game Mode Selection */}
      <div className="w-full max-w-md space-y-3 mb-6 relative z-10">
        {gameModes.map(mode => (
          <button
            key={mode.id}
            onClick={() => handleSelectMode(mode.id)}
            className={cn(
              "w-full p-4 rounded-xl border-2 text-left transition-all duration-200 hover:scale-[1.02]",
              selectedMode === mode.id
                ? "border-gold bg-gradient-to-r from-gold/20 to-gold/10 shadow-lg shadow-gold/10"
                : "border-border bg-card/80 hover:border-gold/50 hover:bg-card"
            )}
          >
            <div className="flex items-center gap-3">
              <div 
                className={cn(
                  "w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors shrink-0",
                  selectedMode === mode.id ? "border-gold" : "border-muted-foreground"
                )}
              >
                {selectedMode === mode.id && (
                  <div className="w-3 h-3 rounded-full bg-gold" />
                )}
              </div>
              <div className="flex-1">
                <h3 className="font-western text-xl text-gold">{mode.name}</h3>
                <p className="text-sm text-muted-foreground">{mode.description}</p>
                
                {/* Show card counts when selected (except custom) */}
                {selectedMode === mode.id && mode.id !== 'custom' && (
                  <CardCountDisplay config={modeConfigs[mode.id]} isDrinking={mode.id === 'drinking'} />
                )}
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* Custom Config Sliders - Only show for custom mode */}
      {selectedMode === 'custom' && (
        <div className="w-full max-w-md space-y-4 mb-6">
          <div className="flex items-center justify-between mb-2">
            <h2 className="font-western text-xl text-gold">Customize Deck</h2>
            <Button
              variant="ghost"
              size="sm"
              onClick={resetToDefault}
              className="text-muted-foreground hover:text-foreground"
            >
              Reset
            </Button>
          </div>
          
          {cardTypes.map(cardType => (
            <div 
              key={cardType}
              className="bg-card rounded-lg p-4 border border-border"
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-14 rounded-md overflow-hidden flex-shrink-0">
                  <img
                    src={cardImages[cardType]}
                    alt={cardType}
                    className="w-full h-full object-cover"
                    loading="eager"
                    decoding="sync"
                  />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-foreground">
                      {cardLabels[cardType]}
                    </span>
                    <span className="text-lg font-western text-gold">
                      {customConfig[cardType]}
                    </span>
                  </div>
                </div>
              </div>
              <Slider
                value={[customConfig[cardType]]}
                onValueChange={([value]) => updateConfig(cardType, value)}
                min={0}
                max={cardType === 'pathway' ? 60 : 20}
                step={1}
                className="w-full"
              />
            </div>
          ))}
        </div>
      )}

      <div className="text-center mb-6">
        <p className="text-muted-foreground">
          Total cards in deck: <span className="font-western text-gold text-xl">{totalCards}</span>
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 relative z-10">
        {hasActiveGame && onResumeGame && (
          <Button
            onClick={handleResumeGame}
            size="lg"
            variant="outline"
            className="font-western text-xl py-8 px-12 border-2 border-gold text-gold hover:bg-gold/20 shadow-lg shadow-gold/10 transition-all hover:scale-105"
          >
            ▶️ Resume Game
          </Button>
        )}
        <Button
          onClick={handleStartGame}
          size="lg"
          className="font-western text-2xl py-8 px-16 bg-gradient-to-r from-primary to-rust hover:from-primary/90 hover:to-rust/90 text-primary-foreground shadow-lg shadow-primary/30 border-2 border-gold/30 transition-all hover:scale-105"
        >
          🎮 {hasActiveGame ? 'New Game' : 'Start Game'}
        </Button>
      </div>
      
      {/* Bottom decorative border */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-gold/50 to-transparent" />
    </div>
  );
});
