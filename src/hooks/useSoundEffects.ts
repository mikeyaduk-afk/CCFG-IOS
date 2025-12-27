import { useCallback, useRef } from 'react';

// Import sound files
import stickemSfx from '@/assets/sfx/stickem.wav';
import drawSfx from '@/assets/sfx/draw.wav';
import lassoSfx from '@/assets/sfx/lasso.wav';
import drinkSfx from '@/assets/sfx/drink.wav';
import sheriffSfx from '@/assets/sfx/sheriff.wav';
import gameoverSfx from '@/assets/sfx/gameover.wav';
import rulesSfx from '@/assets/sfx/rules.wav';
import selectmodeSfx from '@/assets/sfx/selectmode.wav';
import startgameSfx from '@/assets/sfx/startgame.wav';
import menuSfx from '@/assets/sfx/menu.wav';
import claimgoldSfx from '@/assets/sfx/claimgold.wav';
import losepathSfx from '@/assets/sfx/losepath.wav';

export type SoundEffect = 
  | 'stickem' 
  | 'draw' 
  | 'lasso' 
  | 'drink' 
  | 'sheriff' 
  | 'gameover' 
  | 'rules' 
  | 'selectmode' 
  | 'startgame' 
  | 'menu'
  | 'claimgold'
  | 'losepath';

const soundFiles: Record<SoundEffect, string> = {
  stickem: stickemSfx,
  draw: drawSfx,
  lasso: lassoSfx,
  drink: drinkSfx,
  sheriff: sheriffSfx,
  gameover: gameoverSfx,
  rules: rulesSfx,
  selectmode: selectmodeSfx,
  startgame: startgameSfx,
  menu: menuSfx,
  claimgold: claimgoldSfx,
  losepath: losepathSfx,
};

// Map card types to their sound effects
export const cardSoundMap: Record<string, SoundEffect> = {
  stickem: 'stickem',
  draw: 'draw',
  lasso: 'lasso',
  drink: 'drink',
  sheriff: 'sheriff',
};

export function useSoundEffects() {
  const audioCache = useRef<Map<SoundEffect, HTMLAudioElement>>(new Map());

  const playSound = useCallback((sound: SoundEffect) => {
    try {
      // Get or create audio element
      let audio = audioCache.current.get(sound);
      
      if (!audio) {
        audio = new Audio(soundFiles[sound]);
        audioCache.current.set(sound, audio);
      }
      
      // Reset and play
      audio.currentTime = 0;
      audio.play().catch(() => {
        // Ignore autoplay errors
      });
    } catch (error) {
      // Ignore errors
    }
  }, []);

  const playCardSound = useCallback((cardType: string) => {
    const sound = cardSoundMap[cardType];
    if (sound) {
      playSound(sound);
    }
  }, [playSound]);

  return { playSound, playCardSound };
}
