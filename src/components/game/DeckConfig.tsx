import { useState } from 'react';
import { DeckConfig as DeckConfigType, DEFAULT_DECK_CONFIG, CardType } from '@/types/game';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { cn } from '@/lib/utils';

import drawCard from '@/assets/cards/draw.jpg';
import drinkCard from '@/assets/cards/drink.jpg';
import stickemCard from '@/assets/cards/stickem.jpg';
import lassoCard from '@/assets/cards/lasso.jpg';
import rideCard from '@/assets/cards/ride.jpg';
import pathwayCard from '@/assets/cards/pathway.jpg';
import sheriffCard from '@/assets/cards/sheriff.jpg';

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
  onStartGame: (config: DeckConfigType) => void;
}

export function DeckConfig({ onStartGame }: DeckConfigProps) {
  const [config, setConfig] = useState<DeckConfigType>(DEFAULT_DECK_CONFIG);

  const totalCards = Object.values(config).reduce((a, b) => a + b, 0);

  const updateConfig = (key: keyof DeckConfigType, value: number) => {
    setConfig(prev => ({ ...prev, [key]: value }));
  };

  const resetToDefault = () => {
    setConfig(DEFAULT_DECK_CONFIG);
  };

  const cardTypes: (keyof DeckConfigType)[] = [
    'pathway', 'sheriff', 'draw', 'drink', 'stickem', 'lasso', 'ride'
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col items-center p-4 overflow-auto">
      <h1 className="font-western text-4xl sm:text-5xl text-gold mb-2 text-center">
        Trail Blazin'
      </h1>
      <p className="text-muted-foreground mb-6 text-center">Configure your deck</p>

      <div className="w-full max-w-md space-y-4 mb-6">
        {cardTypes.map(cardType => (
          <div 
            key={cardType}
            className="bg-card rounded-lg p-4 border border-border"
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-14 rounded overflow-hidden border border-border flex-shrink-0">
                <img
                  src={cardImages[cardType]}
                  alt={cardType}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-foreground">
                    {cardLabels[cardType]}
                  </span>
                  <span className="text-lg font-western text-gold">
                    {config[cardType]}
                  </span>
                </div>
              </div>
            </div>
            <Slider
              value={[config[cardType]]}
              onValueChange={([value]) => updateConfig(cardType, value)}
              min={0}
              max={cardType === 'pathway' ? 60 : 20}
              step={1}
              className="w-full"
            />
          </div>
        ))}
      </div>

      <div className="text-center mb-6">
        <p className="text-muted-foreground">
          Total cards in deck: <span className="font-western text-gold text-xl">{totalCards}</span>
        </p>
      </div>

      <div className="flex gap-4">
        <Button
          variant="outline"
          onClick={resetToDefault}
          className="font-western"
        >
          Reset to Default
        </Button>
        <Button
          onClick={() => onStartGame(config)}
          className="font-western bg-primary hover:bg-primary/90 text-primary-foreground px-8"
        >
          Start Game
        </Button>
      </div>
    </div>
  );
}
