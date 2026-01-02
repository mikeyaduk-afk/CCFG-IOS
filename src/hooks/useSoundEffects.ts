import { useCallback, useRef, useEffect, useState } from 'react';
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
import tumbleweedSfx from '@/assets/sfx/tumbleweed.wav';
import howdySfx from '@/assets/sfx/audiodesc-select.wav';

// Import voice announcement files
import voiceDrawSfx from '@/assets/sfx/voice/draw.wav';
import voiceDrinkSfx from '@/assets/sfx/voice/drink.wav';
import voiceStickemSfx from '@/assets/sfx/voice/stickem.wav';
import voiceLassoSfx from '@/assets/sfx/voice/lasso.wav';
import voicePathwaySfx from '@/assets/sfx/voice/pathway.wav';
import voiceRideSfx from '@/assets/sfx/voice/ride.wav';
import voiceSheriffSfx from '@/assets/sfx/voice/sheriff.wav';
import voiceRedPosseWinsSfx from '@/assets/sfx/voice/red_posse_wins.wav';
import voiceBluePosseWinsSfx from '@/assets/sfx/voice/blue_posse_wins.wav';
import voiceRedPosseChampionsSfx from '@/assets/sfx/voice/red_posse_champions.wav';
import voiceBluePosseChampionsSfx from '@/assets/sfx/voice/blue_posse_champions.wav';

export type SoundEffect = 
  | 'stickem' | 'draw' | 'lasso' | 'drink' | 'sheriff' | 'gameover' 
  | 'rules' | 'selectmode' | 'startgame' | 'menu' | 'claimgold' 
  | 'losepath' | 'pathway' | 'ride' | 'tumbleweed' | 'howdy'
  | 'voice_stickem' | 'voice_draw' | 'voice_lasso' | 'voice_drink' 
  | 'voice_sheriff' | 'voice_pathway' | 'voice_ride' | 'voice_red_wins' 
  | 'voice_blue_wins' | 'voice_red_champions' | 'voice_blue_champions';

const soundFiles: Record<SoundEffect, string> = {
  stickem: stickemSfx, draw: drawSfx, lasso: lassoSfx, drink: drinkSfx,
  sheriff: sheriffSfx, gameover: gameoverSfx, rules: rulesSfx,
  selectmode: selectmodeSfx, startgame: startgameSfx, menu: menuSfx,
  claimgold: claimgoldSfx, losepath: losepathSfx, pathway: stickemSfx,
  ride: rideSfx, tumbleweed: tumbleweedSfx, howdy: howdySfx,
  voice_stickem: voiceStickemSfx, voice_draw: voiceDrawSfx,
  voice_lasso: voiceLassoSfx, voice_drink: voiceDrinkSfx,
  voice_sheriff: voiceSheriffSfx, voice_pathway: voicePathwaySfx,
  voice_ride: voiceRideSfx, voice_red_wins: voiceRedPosseWinsSfx,
  voice_blue_wins: voiceBluePosseWinsSfx,
  voice_red_champions: voiceRedPosseChampionsSfx,
  voice_blue_champions: voiceBluePosseChampionsSfx,
};

const soundVolumes: Record<SoundEffect, number> = {
  stickem: 0.7, draw: 0.7, lasso: 0.7, drink: 0.8, sheriff: 0.7,
  ride: 0.7, pathway: 0.5, tumbleweed: 1.0, menu: 0.5,
  selectmode: 0.6, startgame: 0.6, rules: 0.5, howdy: 1.0,
  gameover: 0.6, claimgold: 0.6, losepath: 0.6,
  voice_stickem: 1.0, voice_draw: 1.0, voice_lasso: 1.0, voice_drink: 1.0,
  voice_sheriff: 1.0, voice_pathway: 1.0, voice_ride: 1.0,
  voice_red_wins: 1.0, voice_blue_wins: 1.0, voice_red_champions: 1.0,
  voice_blue_champions: 1.0,
};

export const cardSoundMap: Record<string, SoundEffect> = {
  stickem: 'stickem', draw: 'draw', lasso: 'lasso', drink: 'drink',
  sheriff: 'sheriff', ride: 'ride',
};

export const voiceCardSoundMap: Record<string, SoundEffect> = {
  stickem: 'voice_stickem', draw: 'voice_draw', lasso: 'voice_lasso',
  drink: 'voice_drink', sheriff: 'voice_sheriff', pathway: 'voice_pathway',
  ride: 'voice_ride',
};

let audioCtx: AudioContext | null = null;
const audioBuffers = new Map<SoundEffect, AudioBuffer>();
let preloadingStarted = false;

const getAudioCtx = () => {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    audioCtx = new AudioContextClass({
      latencyHint: 'interactive',
      sampleRate: 44100 
    });
  }
  return audioCtx;
};

let lastError: string | null = null;
const listeners: ((error: string | null) => void)[] = [];

const reportError = (msg: string) => {
  lastError = msg;
  listeners.forEach(l => l(msg));
  console.error("[AudioSystem Error]", msg);
};

export function useSoundEffects(audioSettings?: AudioSettings) {
  const [error, setError] = useState<string | null>(lastError);
  const [loadedCount, setLoadedCount] = useState(audioBuffers.size);

  useEffect(() => {
    listeners.push(setError);
    return () => {
      const idx = listeners.indexOf(setError);
      if (idx > -1) listeners.splice(idx, 1);
    };
  }, []);

  useEffect(() => {
    if (preloadingStarted) return;
    preloadingStarted = true;

    const loadSounds = async () => {
      const ctx = getAudioCtx();
      const entries = Object.entries(soundFiles);
      
      for (const [key, url] of entries) {
        if (audioBuffers.has(key as SoundEffect)) continue;
        try {
          const response = await fetch(url);
          if (!response.ok) throw new Error(`HTTP ${response.status}`);
          const arrayBuffer = await response.arrayBuffer();
          const buffer = await ctx.decodeAudioData(arrayBuffer);
          audioBuffers.set(key as SoundEffect, buffer);
          setLoadedCount(prev => prev + 1);
        } catch (e: any) {
          console.error(`[Audio] Preload failed: ${key}`, e);
        }
      }
    };
    
    loadSounds();
  }, []);

  const unlockAudio = useCallback(async () => {
    const ctx = getAudioCtx();
    if (ctx.state !== 'running') {
      try {
        await ctx.resume();
        const source = ctx.createBufferSource();
        source.buffer = ctx.createBuffer(1, 1, 22050);
        source.connect(ctx.destination);
        source.start(0);
      } catch (e: any) {
        reportError(`Unlock failed: ${e.message}`);
      }
    }
  }, []);

  const playSound = useCallback(async (sound: SoundEffect) => {
    if (audioSettings?.soundMode === 'mute') return;
    
    const ctx = getAudioCtx();
    let buffer = audioBuffers.get(sound);

    if (!buffer) {
      // Retry load on demand if buffer is missing
      try {
        const response = await fetch(soundFiles[sound]);
        const arrayBuffer = await response.arrayBuffer();
        buffer = await ctx.decodeAudioData(arrayBuffer);
        audioBuffers.set(sound, buffer);
      } catch (e: any) {
        reportError(`Playback failed (missing asset): ${sound}`);
        return;
      }
    }

    if (ctx.state !== 'running') await unlockAudio();

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const gainNode = ctx.createGain();
    gainNode.gain.value = soundVolumes[sound] ?? 0.7;
    source.connect(gainNode);
    gainNode.connect(ctx.destination);
    source.start(0);
  }, [audioSettings?.soundMode, unlockAudio]);

  const playCardSound = useCallback((cardType: string) => {
    if (audioSettings?.soundMode === 'mute') return;
    const type = cardType.toLowerCase().trim();
    
    if (audioSettings?.soundMode === 'audioDescription') {
      if (type === 'pathway') {
        if (audioSettings.pathwayAudio) playSound('voice_pathway');
        return;
      }
      const voiceSound = voiceCardSoundMap[type];
      if (voiceSound) {
        playSound(voiceSound);
        return;
      }
    }
    const sound = cardSoundMap[type];
    if (sound) playSound(sound);
  }, [playSound, audioSettings?.soundMode, audioSettings?.pathwayAudio]);

  const playWinSound = useCallback((winner: 1 | 2, isSeriesChampion: boolean = false) => {
    if (audioSettings?.soundMode === 'mute') return;
    if (audioSettings?.soundMode === 'audioDescription') {
      const key = isSeriesChampion 
        ? (winner === 1 ? 'voice_red_champions' : 'voice_blue_champions') 
        : (winner === 1 ? 'voice_red_wins' : 'voice_blue_wins');
      playSound(key);
    } else {
      playSound('gameover');
    }
  }, [playSound, audioSettings?.soundMode]);

  return { 
    playSound, 
    playCardSound, 
    playWinSound, 
    unlockAudio, 
    soundsLoaded: loadedCount === Object.keys(soundFiles).length,
    lastError: error 
  };
}
