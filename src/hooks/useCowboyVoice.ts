import { useCallback } from 'react';
import { CARD_DESCRIPTIONS, CardType } from '@/types/game';

const COWBOY_VOICE_SETTINGS = {
  rate: 0.8,
  pitch: 0.7,
};

export function useCowboyVoice() {
  const speak = useCallback((cardType: CardType) => {
    if (!('speechSynthesis' in window)) return;
    
    // Cancel any ongoing speech
    speechSynthesis.cancel();
    
    const description = CARD_DESCRIPTIONS[cardType];
    if (!description) return;
    
    const utterance = new SpeechSynthesisUtterance(description.title);
    utterance.rate = COWBOY_VOICE_SETTINGS.rate;
    utterance.pitch = COWBOY_VOICE_SETTINGS.pitch;
    
    // Try to find a deeper male voice
    const voices = speechSynthesis.getVoices();
    const maleVoice = voices.find(
      v => v.lang.startsWith('en') && (v.name.toLowerCase().includes('male') || v.name.includes('Daniel') || v.name.includes('James'))
    ) || voices.find(v => v.lang.startsWith('en'));
    
    if (maleVoice) {
      utterance.voice = maleVoice;
    }
    
    speechSynthesis.speak(utterance);
  }, []);

  return { speak };
}
