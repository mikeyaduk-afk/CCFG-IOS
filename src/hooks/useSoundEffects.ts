import { useCallback, useRef } from 'react';
import { AudioSettings } from '@/types/game';

// Import regular sound files
import stickemSfx from '@/assets/sfx/stickem.wav';
import drawSfx from '@/assets/sfx/draw.wav';
import lassoSfx from '@/assets/sfx/lasso.wav';
import drinkSfx from '@/assets/sfx/drink.wav';
import sheriffSfx from '@/assets/sfx/sheriff.wav';
import rideSfx from '@/assets/sfx/ride.wav';
import gameoverSfx from '@/assets/sfx/gameover.wav';
import rulesSfx from '@/assets/sfx/rules.wav';
import selectmodeSfx from '@/assets/sfx/selectmode.wav';
import startgameSfx from '@/assets/sfx/startgame.wav';
import menuSfx from '@/assets/sfx/menu.wav';
import claimgoldSfx from '@/assets/sfx/claimgold.wav';
import losepathSfx from '@/assets/sfx/losepath.wav';
import howdySfx from '@/assets/sfx/audiodesc-select.mp3';

// Import voice announcement files
import voiceDrawSfx from '@/assets/sfx/voice/draw.mp3';
import voiceDrinkSfx from '@/assets/sfx/voice/drink.mp3';
import voiceStickemSfx from '@/assets/sfx/voice/stickem.mp3';
import voiceLassoSfx from '@/assets/sfx/voice/lasso.mp3';
import voicePathwaySfx from '@/assets/sfx/voice/pathway.mp3';
import voiceRideSfx from '@/assets/sfx/voice/ride.mp3';
import voiceSheriffSfx from '@/assets/sfx/voice/sheriff.mp3';
import voiceRedPosseWinsSfx from '@/assets/sfx/voice/red_posse_wins.mp3';
import voiceBluePosseWinsSfx from '@/assets/sfx/voice/blue_posse_wins.mp3';
import voiceRedPosseChampionsSfx from '@/assets/sfx/voice/red_posse_champions.mp3';
import voiceBluePosseChampionsSfx from '@/assets/sfx/voice/blue_posse_champions.mp3';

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
  | 'losepath'
  | 'pathway'
  | 'ride'
  | 'howdy'
  | 'voice_stickem'
  | 'voice_draw'
  | 'voice_lasso'
  | 'voice_drink'
  | 'voice_sheriff'
  | 'voice_pathway'
  | 'voice_ride'
  | 'voice_red_wins'
  | 'voice_blue_wins'
  | 'voice_red_champions'
  | 'voice_blue_champions';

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
  pathway: stickemSfx, // Placeholder - pathway doesn't have a regular sfx
  ride: rideSfx,
  howdy: howdySfx,
  voice_stickem: voiceStickemSfx,
  voice_draw: voiceDrawSfx,
  voice_lasso: voiceLassoSfx,
  voice_drink: voiceDrinkSfx,
  voice_sheriff: voiceSheriffSfx,
  voice_pathway: voicePathwaySfx,
  voice_ride: voiceRideSfx,
  voice_red_wins: voiceRedPosseWinsSfx,
  voice_blue_wins: voiceBluePosseWinsSfx,
  voice_red_champions: voiceRedPosseChampionsSfx,
  voice_blue_champions: voiceBluePosseChampionsSfx,
};

// Volume levels for each sound effect (0.0 to 1.0) - balanced for consistent loudness
const soundVolumes: Record<SoundEffect, number> = {
  // Card action sounds
  stickem: 0.7,
  draw: 0.7,
  lasso: 0.7,
  drink: 0.7,
  sheriff: 0.7,
  ride: 0.7,
  pathway: 0.5,
  
  // UI/Menu sounds
  menu: 0.5,
  selectmode: 0.5,
  startgame: 0.6,
  rules: 0.5,
  howdy: 0.7,
  
  // Game event sounds
  gameover: 0.6,
  claimgold: 0.6,
  losepath: 0.6,
  
  // Voice announcements (louder for clarity)
  voice_stickem: 0.85,
  voice_draw: 0.85,
  voice_lasso: 0.85,
  voice_drink: 0.85,
  voice_sheriff: 0.85,
  voice_pathway: 0.85,
  voice_ride: 0.85,
  voice_red_wins: 0.9,
  voice_blue_wins: 0.9,
  voice_red_champions: 0.9,
  voice_blue_champions: 0.9,
};

// Map card types to their regular sound effects
export const cardSoundMap: Record<string, SoundEffect> = {
  stickem: 'stickem',
  draw: 'draw',
  lasso: 'lasso',
  drink: 'drink',
  sheriff: 'sheriff',
  ride: 'ride',
};

// Map card types to their voice announcement sounds
export const voiceCardSoundMap: Record<string, SoundEffect> = {
  stickem: 'voice_stickem',
  draw: 'voice_draw',
  lasso: 'voice_lasso',
  drink: 'voice_drink',
  sheriff: 'voice_sheriff',
  pathway: 'voice_pathway',
  ride: 'voice_ride',
};

// Preload sounds outside of React to avoid hook order issues during HMR
const preloadedAudio = new Map<SoundEffect, HTMLAudioElement>();
let soundsPreloaded = false;

function preloadAllSounds() {
  if (soundsPreloaded) return;
  soundsPreloaded = true;
  
  const allSounds: SoundEffect[] = [
    'menu', 'rules', 'selectmode', 'startgame',
    'draw', 'drink', 'lasso', 'stickem', 'ride', 'sheriff', 'pathway',
    'gameover', 'losepath', 'claimgold',
    'voice_draw', 'voice_drink', 'voice_lasso', 'voice_stickem', 
    'voice_ride', 'voice_sheriff', 'voice_pathway',
    'voice_red_wins', 'voice_blue_wins', 'voice_red_champions', 'voice_blue_champions'
  ];
  
  allSounds.forEach(sound => {
    if (!preloadedAudio.has(sound)) {
      const audio = new Audio(soundFiles[sound]);
      audio.preload = 'auto';
      audio.load();
      preloadedAudio.set(sound, audio);
    }
  });
}

// Start preloading immediately when module loads
preloadAllSounds();

export function useSoundEffects(audioSettings?: AudioSettings) {
  const audioCache = useRef<Map<SoundEffect, HTMLAudioElement>>(preloadedAudio);
  const audioContextUnlocked = useRef(false);

  // Unlock audio context on first user interaction (for mobile)
  const unlockAudio = useCallback(() => {
    if (audioContextUnlocked.current) return;
    
    // Create a silent audio context to unlock mobile audio
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContext) {
        const ctx = new AudioContext();
        const buffer = ctx.createBuffer(1, 1, 22050);
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.connect(ctx.destination);
        source.start(0);
        ctx.resume();
      }
      audioContextUnlocked.current = true;
    } catch (e) {
      // Ignore errors
    }
  }, []);

  const playSound = useCallback((sound: SoundEffect) => {
    // Check if muted
    if (audioSettings?.soundMode === 'mute') {
      return;
    }
    
    // Ensure audio is unlocked
    unlockAudio();
    
    try {
      // Get or create audio element
      let audio = audioCache.current.get(sound);
      
      if (!audio) {
        audio = new Audio(soundFiles[sound]);
        audio.preload = 'auto';
        audioCache.current.set(sound, audio);
      }
      
      // Clone for overlapping sounds and immediate playback
      const clone = audio.cloneNode() as HTMLAudioElement;
      
      // Apply balanced volume for this sound
      clone.volume = soundVolumes[sound] ?? 0.7;
      
      // Play immediately
      clone.play().catch(() => {
        // Ignore autoplay errors - try original as fallback
        audio!.currentTime = 0;
        audio!.volume = soundVolumes[sound] ?? 0.7;
        audio!.play().catch(() => {});
      });
    } catch (error) {
      // Ignore errors
    }
  }, [audioSettings?.soundMode, unlockAudio]);

  const playCardSound = useCallback((cardType: string) => {
    // If muted, don't play anything
    if (audioSettings?.soundMode === 'mute') {
      return;
    }
    
    // Check if audio description mode is enabled
    if (audioSettings?.soundMode === 'audioDescription') {
      // For pathway, check if pathway audio is enabled
      if (cardType === 'pathway') {
        if (audioSettings.pathwayAudio) {
          playSound('voice_pathway');
        }
        return;
      }
      
      // Play voice announcement for action cards and sheriff
      const voiceSound = voiceCardSoundMap[cardType];
      if (voiceSound) {
        playSound(voiceSound);
        return;
      }
    }
    
    // Regular card sounds (only for action cards and sheriff when not in audio description mode)
    const sound = cardSoundMap[cardType];
    if (sound) {
      playSound(sound);
    }
  }, [playSound, audioSettings?.soundMode, audioSettings?.pathwayAudio]);

  const playWinSound = useCallback((winner: 1 | 2, isSeriesChampion: boolean = false) => {
    if (audioSettings?.soundMode === 'mute') {
      return;
    }
    
    if (audioSettings?.soundMode === 'audioDescription') {
      if (isSeriesChampion) {
        // Champions sound for winning best of 3 series
        playSound(winner === 1 ? 'voice_red_champions' : 'voice_blue_champions');
      } else {
        // Regular win sound
        playSound(winner === 1 ? 'voice_red_wins' : 'voice_blue_wins');
      }
    } else {
      playSound('gameover');
    }
  }, [playSound, audioSettings?.soundMode]);

  return { playSound, playCardSound, playWinSound, unlockAudio };
}
