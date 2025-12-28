import { useState, memo } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { cn } from '@/lib/utils';
import { DeckConfig, GameMode, DEFAULT_DECK_CONFIG, DRINKING_DECK_CONFIG, LAW_DECK_CONFIG, LUCK_DECK_CONFIG } from '@/types/game';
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

const cardLabels: Record<keyof DeckConfig, string> = {
  pathway: 'Trail',
  sheriff: 'Sheriff',
  draw: 'Draw!',
  drink: 'Drink!',
  stickem: "Stick 'em Up!",
  lasso: 'Lasso!',
  ride: "Ride 'em Cowboy!",
};

interface GameModeOption {
  id: GameMode;
  name: string;
  description: string;
}

const gameModes: GameModeOption[] = [
  { id: 'classic', name: 'Classic', description: 'The original wild west showdown' },
  { id: 'drinking', name: 'Drinking', description: 'Double the drinking action!' },
  { id: 'law', name: 'I Am The Law', description: 'Double Sheriffs' },
  { id: 'luck', name: 'Luck of the Draw', description: 'No actions except Draw!' },
  { id: 'custom', name: 'Custom', description: 'Build your own deck' },
];

const modeConfigs: Record<Exclude<GameMode, 'custom'>, DeckConfig> = {
  classic: DEFAULT_DECK_CONFIG,
  drinking: DRINKING_DECK_CONFIG,
  law: LAW_DECK_CONFIG,
  luck: LUCK_DECK_CONFIG,
};

interface DeckConfigModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentMode: GameMode;
  currentConfig: DeckConfig;
  onSave: (mode: GameMode, config: DeckConfig) => void;
}

export const DeckConfigModal = memo(function DeckConfigModal({
  open,
  onOpenChange,
  currentMode,
  currentConfig,
  onSave,
}: DeckConfigModalProps) {
  const [selectedMode, setSelectedMode] = useState<GameMode>(currentMode);
  const [customConfig, setCustomConfig] = useState<DeckConfig>(currentConfig);
  const { playSound } = useSoundEffects();

  const handleSelectMode = (mode: GameMode) => {
    playSound('selectmode');
    setSelectedMode(mode);
    if (mode !== 'custom') {
      setCustomConfig(modeConfigs[mode]);
    }
  };

  const getConfigForMode = (): DeckConfig => {
    if (selectedMode === 'custom') {
      return customConfig;
    }
    return modeConfigs[selectedMode];
  };

  const totalCards = Object.values(getConfigForMode()).reduce((a, b) => a + b, 0);
  const isValidDeck = totalCards >= 16;

  const updateConfig = (key: keyof DeckConfig, value: number) => {
    setCustomConfig(prev => ({ ...prev, [key]: value }));
  };

  const handleSave = () => {
    playSound('menu');
    onSave(selectedMode, getConfigForMode());
    onOpenChange(false);
  };

  const cardTypes: (keyof DeckConfig)[] = [
    'pathway', 'sheriff', 'draw', 'drink', 'stickem', 'lasso', 'ride'
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md max-h-[85vh] overflow-y-auto bg-gradient-to-b from-card to-background border-gold/30">
        <DialogHeader>
          <DialogTitle className="font-western text-2xl text-gold text-center">
            Deck Settings
          </DialogTitle>
        </DialogHeader>

        {/* Game Mode Selection */}
        <div className="space-y-2">
          {gameModes.map(mode => (
            <button
              key={mode.id}
              onClick={() => handleSelectMode(mode.id)}
              className={cn(
                "w-full p-3 rounded-lg border-2 text-left transition-all",
                selectedMode === mode.id
                  ? "border-gold bg-gold/10"
                  : "border-border bg-card/60 hover:border-gold/50"
              )}
            >
              <div className="flex items-center gap-2">
                <div 
                  className={cn(
                    "w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0",
                    selectedMode === mode.id ? "border-gold" : "border-muted-foreground"
                  )}
                >
                  {selectedMode === mode.id && (
                    <div className="w-2 h-2 rounded-full bg-gold" />
                  )}
                </div>
                <div className="flex-1">
                  <h3 className="font-western text-lg text-gold">{mode.name}</h3>
                  <p className="text-xs text-muted-foreground">{mode.description}</p>
                </div>
              </div>
            </button>
          ))}
        </div>

        {/* Custom Config Sliders */}
        {selectedMode === 'custom' && (
          <div className="space-y-3 mt-4">
            <h3 className="font-western text-lg text-gold">Customize Deck</h3>
            {cardTypes.map(cardType => (
              <div 
                key={cardType}
                className="bg-card/60 rounded-lg p-3 border border-border"
              >
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-8 h-11 rounded overflow-hidden flex-shrink-0">
                    <img
                      src={cardImages[cardType]}
                      alt={cardType}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 flex items-center justify-between">
                    <span className="text-sm font-semibold text-foreground">
                      {cardLabels[cardType]}
                    </span>
                    <span className="text-lg font-western text-gold">
                      {customConfig[cardType]}
                    </span>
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

        {/* Card count summary */}
        <div className="text-center py-2">
          <p className="text-sm text-muted-foreground">
            Total cards: <span className={cn("font-western text-lg", isValidDeck ? "text-gold" : "text-red-400")}>{totalCards}</span>
          </p>
          {!isValidDeck && (
            <span className="text-red-400 text-xs">Need at least 16 cards</span>
          )}
        </div>

        {/* Save button */}
        <Button
          onClick={handleSave}
          disabled={!isValidDeck}
          className="w-full font-western text-lg py-6 bg-gradient-to-b from-primary to-rust text-primary-foreground border-t border-gold/30"
        >
          Save Settings
        </Button>
      </DialogContent>
    </Dialog>
  );
});
