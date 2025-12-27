import { memo } from 'react';
import { SoundMode, AudioSettings } from '@/types/game';
import { cn } from '@/lib/utils';

interface LobbySoundSettingsProps {
  audioSettings: AudioSettings;
  onAudioSettingsChange: (settings: AudioSettings) => void;
}

export const LobbySoundSettings = memo(function LobbySoundSettings({
  audioSettings,
  onAudioSettingsChange,
}: LobbySoundSettingsProps) {
  const handleSoundModeChange = (mode: SoundMode) => {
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