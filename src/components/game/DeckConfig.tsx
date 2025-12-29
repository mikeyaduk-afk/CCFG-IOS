import { useState, memo, useMemo, useRef } from 'react';
import { DeckConfig as DeckConfigType, DEFAULT_DECK_CONFIG, DRINKING_DECK_CONFIG, LAW_DECK_CONFIG, LUCK_DECK_CONFIG, GameMode, AudioSettings, DEFAULT_AUDIO_SETTINGS, SeriesState, INITIAL_SERIES_STATE } from '@/types/game';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Checkbox } from '@/components/ui/checkbox';
import { cn } from '@/lib/utils';
import { useSoundEffects } from '@/hooks/useSoundEffects';
import { Volume2, ArrowLeft } from 'lucide-react';

import audioDescSelectSfx from '@/assets/sfx/audiodesc-select.mp3';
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
  pathway: 'Trail',
  sheriff: 'Sheriff',
  draw: 'Draw!',
  drink: 'Drink!',
  stickem: "Stick 'em Up!",
  lasso: 'Lasso!',
  ride: "Ride 'em Cowboy!",
};

interface DeckConfigProps {
  onStartGame: (config: DeckConfigType, mode: GameMode, audioSettings: AudioSettings, bestOf3: boolean) => void;
  onResumeGame?: (audioSettings: AudioSettings, bestOf3: boolean) => void;
  onBack?: () => void;
  hasActiveGame?: boolean;
  initialAudioSettings?: AudioSettings;
  initialMode?: GameMode;
  initialConfig?: DeckConfigType;
  seriesState?: SeriesState;
  onContinueSeriesNewDeck?: (config: DeckConfigType, mode: GameMode, audioSettings: AudioSettings) => void;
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
  { id: 'luck', name: 'Luck of the Draw', description: 'No actions except draw! (finger guns)' },
  { id: 'custom', name: 'Custom', description: 'Build your own deck (must be at least 16 cards)' },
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

// Audio preview cards component
const AudioPreviewCards = memo(function AudioPreviewCards({ 
  pathwayAudioEnabled, 
  onPathwayToggle,
  onPlayPreview 
}: { 
  pathwayAudioEnabled: boolean;
  onPathwayToggle: (enabled: boolean) => void;
  onPlayPreview: (cardType: string) => void;
}) {
  const allCards = ['draw', 'drink', 'stickem', 'lasso', 'ride', 'pathway', 'sheriff'] as const;
  
  return (
    <div className="w-full max-w-md mb-6 p-4 bg-card/80 rounded-xl border border-gold/30">
      <p className="text-sm text-sand/70 mb-4 text-center font-western">
        Click cards to preview cowboy announcements
      </p>
      <div className="grid grid-cols-4 gap-3">
        {allCards.map(cardType => (
          <div key={cardType} className="flex flex-col items-center gap-1">
            <button
              onClick={() => onPlayPreview(cardType)}
              className="relative w-14 h-20 rounded-lg overflow-hidden border-2 border-border hover:border-gold transition-all hover:scale-105 active:scale-95"
            >
              <img
                src={cardImages[cardType]}
                alt={cardLabels[cardType]}
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-0 left-0 right-0 bg-black/60 py-1 flex justify-center">
                <Volume2 className="w-4 h-4 text-gold" />
              </div>
            </button>
            <span className="text-xs text-sand/60 text-center leading-tight">
              {cardLabels[cardType]}
            </span>
            {cardType === 'pathway' && (
              <div className="flex items-center gap-1 mt-1">
                <Checkbox
                  id="pathway-audio"
                  checked={pathwayAudioEnabled}
                  onCheckedChange={(checked) => onPathwayToggle(checked === true)}
                  className="h-3 w-3 border-sand/50 data-[state=checked]:bg-gold data-[state=checked]:border-gold"
                />
                <label 
                  htmlFor="pathway-audio" 
                  className="text-[10px] text-sand/50 cursor-pointer"
                >
                  On
                </label>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
});

export const DeckConfig = memo(function DeckConfig({ 
  onStartGame, 
  onResumeGame,
  onBack,
  hasActiveGame = false,
  initialAudioSettings = DEFAULT_AUDIO_SETTINGS,
  initialMode = 'classic',
  initialConfig,
  seriesState,
  onContinueSeriesNewDeck
}: DeckConfigProps) {
  const [selectedMode, setSelectedMode] = useState<GameMode>(initialMode);
  const [customConfig, setCustomConfig] = useState<DeckConfigType>(
    initialConfig && initialMode === 'custom' 
      ? initialConfig 
      : {
          pathway: 16,
          sheriff: 0,
          draw: 0,
          drink: 0,
          stickem: 0,
          lasso: 0,
          ride: 0,
        }
  );
  const [audioSettings, setAudioSettings] = useState<AudioSettings>(initialAudioSettings);
  const [bestOf3Enabled, setBestOf3Enabled] = useState(seriesState?.enabled ?? false);
  const { playSound } = useSoundEffects(audioSettings);
  const audioDescAudioRef = useRef<HTMLAudioElement | null>(null);

  // Check if we're continuing a series - simply check if the callback is provided
  // This is more reliable than checking currentGame since that depends on state timing
  const isContinuingSeries = !!onContinueSeriesNewDeck;

  const playAudioDescSound = () => {
    if (!audioDescAudioRef.current) {
      audioDescAudioRef.current = new Audio(audioDescSelectSfx);
    }
    audioDescAudioRef.current.volume = 0.85;
    audioDescAudioRef.current.currentTime = 0;
    audioDescAudioRef.current.play().catch(() => {});
  };

  const handleSoundModeChange = (mode: AudioSettings['soundMode']) => {
    if (mode === 'audioDescription') {
      playAudioDescSound();
    } else if (mode === 'game') {
      playSound('claimgold');
    }
    setAudioSettings(prev => ({ ...prev, soundMode: mode }));
  };

  const handleSelectMode = (mode: GameMode) => {
    playSound('selectmode');
    setSelectedMode(mode);
  };

  const handleStartGame = () => {
    playSound('startgame');
    const config = getConfigForMode();
    if (onContinueSeriesNewDeck) {
      // Continue the series with a new deck
      onContinueSeriesNewDeck(config, selectedMode, audioSettings);
    } else {
      onStartGame(config, selectedMode, audioSettings, bestOf3Enabled);
    }
  };

  const handleResumeGame = () => {
    playSound('menu');
    onResumeGame?.(audioSettings, bestOf3Enabled);
  };

  const getConfigForMode = (): DeckConfigType => {
    if (selectedMode === 'custom') {
      return customConfig;
    }
    return modeConfigs[selectedMode];
  };

  const totalCards = Object.values(getConfigForMode()).reduce((a, b) => a + b, 0);
  const isValidDeck = totalCards >= 16;

  const updateConfig = (key: keyof DeckConfigType, value: number) => {
    setCustomConfig(prev => ({ ...prev, [key]: value }));
  };

  const resetToDefault = () => {
    setCustomConfig({
      pathway: 16,
      sheriff: 0,
      draw: 0,
      drink: 0,
      stickem: 0,
      lasso: 0,
      ride: 0,
    });
  };

  const handlePlayPreview = (cardType: string) => {
    // Create a temporary audio for preview
    const voiceSounds: Record<string, string> = {
      draw: '/src/assets/sfx/voice/draw.mp3',
      drink: '/src/assets/sfx/voice/drink.mp3',
      stickem: '/src/assets/sfx/voice/stickem.mp3',
      lasso: '/src/assets/sfx/voice/lasso.mp3',
      ride: '/src/assets/sfx/voice/ride.mp3',
      pathway: '/src/assets/sfx/voice/pathway.mp3',
      sheriff: '/src/assets/sfx/voice/sheriff.mp3',
    };
    
    // Use dynamic import for the audio files
    const voiceMap: Record<string, SoundEffect> = {
      draw: 'voice_draw',
      drink: 'voice_drink', 
      stickem: 'voice_stickem',
      lasso: 'voice_lasso',
      ride: 'voice_ride',
      pathway: 'voice_pathway',
      sheriff: 'voice_sheriff',
    };
    
    const sound = voiceMap[cardType];
    if (sound) {
      playSound(sound as any);
    }
  };

  const cardTypes: (keyof DeckConfigType)[] = [
    'pathway', 'sheriff', 'draw', 'drink', 'stickem', 'lasso', 'ride'
  ];

  const handleBack = () => {
    playSound('menu');
    onBack?.();
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[hsl(25,50%,5%)] via-background to-[hsl(15,60%,8%)] flex flex-col items-center p-4 overflow-auto relative animate-[fade-in_0.4s_ease-out]">
      {/* Sunset overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-[hsl(5,70%,12%,0.2)] via-transparent to-[hsl(35,70%,15%,0.15)] pointer-events-none" />
      
      {/* Back button */}
      {onBack && (
        <button
          onClick={handleBack}
          className="absolute top-4 left-4 z-20 flex items-center gap-1 text-sand/70 hover:text-gold transition-colors font-western"
        >
          <ArrowLeft className="w-5 h-5" />
          <span className="text-sm">Back</span>
        </button>
      )}
      
      {/* Dust particles - memoized */}
      <DustParticles />

      {/* Spacer when back button is present */}
      {onBack && <div className="h-8" />}

      <h1 
        className="font-western text-4xl sm:text-5xl text-gold mb-2 text-center relative z-10"
        style={{ textShadow: '0 0 20px hsl(38 100% 50% / 0.4), 0 4px 8px rgba(0,0,0,0.8)' }}
      >
        Choose Your Mode
      </h1>
      <p className="text-sand/70 mb-4 text-center relative z-10 font-western tracking-wide">Select how you want to play</p>

      {/* Sound Mode Selection */}
      <div className="w-full max-w-md mb-4 relative z-10">
        <div className="p-4 rounded-xl border-2 border-border bg-card/80">
          <p className="font-western text-lg text-gold mb-3">🔊 Sound</p>
          <div className="flex gap-2">
            {(['game', 'audioDescription', 'mute'] as const).map((mode) => (
              <button
                key={mode}
                onClick={() => handleSoundModeChange(mode)}
                className={cn(
                  "flex-1 py-2 px-3 rounded-lg border-2 font-western text-sm transition-all",
                  audioSettings.soundMode === mode
                    ? "border-gold bg-gold/20 text-gold"
                    : "border-border bg-card/50 text-sand/70 hover:border-gold/50"
                )}
              >
                {mode === 'game' && 'Game'}
                {mode === 'audioDescription' && 'Audio Description'}
                {mode === 'mute' && 'Mute'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Audio Preview Cards - only show when audio description is enabled */}
      {audioSettings.soundMode === 'audioDescription' && (
        <AudioPreviewCards
          pathwayAudioEnabled={audioSettings.pathwayAudio}
          onPathwayToggle={(enabled) => 
            setAudioSettings(prev => ({ ...prev, pathwayAudio: enabled }))
          }
          onPlayPreview={handlePlayPreview}
        />
      )}

      {/* Best of 3 Toggle - only show when not continuing a series */}
      {!isContinuingSeries && (
        <div className="w-full max-w-md mb-4 relative z-10">
          <button 
            type="button"
            className="w-full p-4 rounded-xl border-2 border-border bg-card/80 cursor-pointer hover:border-gold/50 transition-colors text-left"
            onClick={() => {
              const newValue = !bestOf3Enabled;
              setBestOf3Enabled(newValue);
              if (newValue) {
                playSound('rules');
              }
            }}
          >
            <div className="flex items-center gap-3">
              <div 
                className={cn(
                  "h-5 w-5 shrink-0 rounded border-2 flex items-center justify-center transition-colors",
                  bestOf3Enabled 
                    ? "bg-gold border-gold" 
                    : "border-gold/50 bg-transparent"
                )}
              >
                {bestOf3Enabled && (
                  <svg className="w-3 h-3 text-background" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                )}
              </div>
              <div className="flex-1">
                <span className="font-western text-lg text-gold">🏆 Best of 3</span>
                <p className="text-sm text-muted-foreground">Play a series - first to 2 wins takes the crown!</p>
              </div>
            </div>
          </button>
        </div>
      )}

      {/* Series Score Display - only show when continuing a series */}
      {isContinuingSeries && seriesState && (
        <div className="w-full max-w-md mb-4 relative z-10">
          <div className="p-4 rounded-xl border-2 border-gold/50 bg-gold/10">
            <div className="text-center">
              <p className="font-western text-sm text-sand/70 mb-2">Series Score</p>
              <div className="flex items-center justify-center gap-4">
                <span className="font-western text-2xl text-player1">{seriesState.scores.posse1}</span>
                <span className="text-gold text-xl">vs</span>
                <span className="font-western text-2xl text-player2">{seriesState.scores.posse2}</span>
              </div>
              <p className="font-western text-sm text-gold mt-2">
                {seriesState.scores.posse1 === seriesState.scores.posse2 
                  ? '🔥 Final Showdown!' 
                  : `Game ${seriesState.currentGame} of 3`}
              </p>
            </div>
          </div>
        </div>
      )}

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
          Total cards in deck: <span className={cn("font-western text-xl", isValidDeck ? "text-gold" : "text-red-400")}>{totalCards}</span>
          {!isValidDeck && selectedMode === 'custom' && (
            <span className="block text-red-400 text-sm mt-1">Need at least 16 cards to play</span>
          )}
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
            Resume Game
          </Button>
        )}
        <Button
          onClick={handleStartGame}
          size="lg"
          disabled={!isValidDeck}
          className="font-western text-2xl py-8 px-16 bg-gradient-to-r from-primary to-rust hover:from-primary/90 hover:to-rust/90 text-primary-foreground shadow-lg shadow-primary/30 border-2 border-gold/30 transition-all hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
        >
          {isContinuingSeries && seriesState 
            ? `Start Game ${seriesState.currentGame}` 
            : hasActiveGame 
              ? (selectedMode === 'custom' ? 'Create Game' : 'New Game') 
              : 'Start Game'}
        </Button>
      </div>
      
      {/* Bottom decorative border */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-gold/50 to-transparent" />
    </div>
  );
});

type SoundEffect = Parameters<ReturnType<typeof useSoundEffects>['playSound']>[0];
