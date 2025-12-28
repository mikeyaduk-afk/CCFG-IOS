import { memo, useRef } from 'react';
import { SoundMode, AudioSettings } from '@/types/game';
import { cn } from '@/lib/utils';

import selectmodeSfx from '@/assets/sfx/selectmode.wav';
import audioDescSelectSfx from '@/assets/sfx/audiodesc-select.mp3';

interface LobbySoundSettingsProps {
  audioSettings: AudioSettings;
  onAudioSettingsChange: (settings: AudioSettings) => void;
}

export const LobbySoundSettings = memo(function LobbySoundSettings({
  audioSettings,
  onAudioSettingsChange,
}: LobbySoundSettingsProps) {
  const selectAudioRef = useRef<HTMLAudioElement | null>(null);
  const audioDescAudioRef = useRef<HTMLAudioElement | null>(null);

  const playSelectSound = () => {
    if (!selectAudioRef.current) {
      selectAudioRef.current = new Audio(selectmodeSfx);
    }
    selectAudioRef.current.volume = 0.5;
    selectAudioRef.current.currentTime = 0;
    selectAudioRef.current.play().catch(() => {});
  };

  const playAudioDescSound = () => {
    if (!audioDescAudioRef.current) {
      audioDescAudioRef.current = new Audio(audioDescSelectSfx);
    }
    audioDescAudioRef.current.volume = 0.85;
    audioDescAudioRef.current.currentTime = 0;
    audioDescAudioRef.current.play().catch(() => {});
  };

  const handleSoundModeChange = (mode: SoundMode) => {
    // Play appropriate sound based on selection
    if (mode === 'game') {
      playSelectSound();
    } else if (mode === 'audioDescription') {
      playAudioDescSound();
    }
    // No sound for mute
    
    onAudioSettingsChange({ ...audioSettings, soundMode: mode });
  };

  return (
    <div className="p-3 rounded-xl border border-gold/30 bg-card/60">
      <p className="font-western text-sm text-gold mb-2">🔊 Sound:</p>
      <div className="flex gap-2">
        {(['game', 'audioDescription', 'mute'] as const).map((mode) => (
          <button
            key={mode}
            onClick={() => handleSoundModeChange(mode)}
            className={cn(
              "flex-1 py-2 px-2 rounded-lg border-2 font-western text-xs transition-all",
              audioSettings.soundMode === mode
                ? "border-gold bg-gold/20 text-gold"
                : "border-border bg-card/50 text-sand/70 hover:border-gold/50"
            )}
          >
            {mode === 'game' && 'Game'}
            {mode === 'audioDescription' && 'Audio Desc'}
            {mode === 'mute' && 'Mute'}
          </button>
        ))}
      </div>
    </div>
  );
});