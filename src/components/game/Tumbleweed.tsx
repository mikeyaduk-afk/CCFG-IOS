import { memo, useEffect, useState, useRef, useImperativeHandle, forwardRef, useCallback } from 'react';
import tumbleweedSfx from '@/assets/sfx/tumbleweed.wav';
import { AudioSettings } from '@/types/game';

interface TumbleweedProps {
  shouldTrigger: boolean;
  onComplete: () => void;
  audioSettings: AudioSettings;
  forceHide?: boolean;
}

export interface TumbleweedRef {
  hide: () => void;
  fadeOutAudio: () => void;
}

// Animation duration in ms - smooth roll across screen
const ANIMATION_DURATION = 5000;
// Audio fade out duration in ms
const AUDIO_FADE_DURATION = 300;

export const Tumbleweed = memo(forwardRef<TumbleweedRef, TumbleweedProps>(function Tumbleweed(
  { shouldTrigger, onComplete, audioSettings, forceHide },
  ref
) {
  const [isVisible, setIsVisible] = useState(false);
  const [fromLeft, setFromLeft] = useState(false);
  const animationRef = useRef<number | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fadeIntervalRef = useRef<number | null>(null);
  const directionRef = useRef(false); // false = right to left, true = left to right

  // Fade out audio smoothly
  const fadeOutAudio = useCallback(() => {
    if (fadeIntervalRef.current) {
      clearInterval(fadeIntervalRef.current);
    }
    
    if (audioRef.current && !audioRef.current.paused) {
      const startVolume = audioRef.current.volume;
      const steps = 10;
      const stepDuration = AUDIO_FADE_DURATION / steps;
      const volumeStep = startVolume / steps;
      let currentStep = 0;
      
      fadeIntervalRef.current = window.setInterval(() => {
        currentStep++;
        if (audioRef.current) {
          audioRef.current.volume = Math.max(0, startVolume - (volumeStep * currentStep));
          if (currentStep >= steps) {
            audioRef.current.pause();
            audioRef.current.volume = 0.7; // Reset for next play
            if (fadeIntervalRef.current) {
              clearInterval(fadeIntervalRef.current);
              fadeIntervalRef.current = null;
            }
          }
        }
      }, stepDuration);
    }
  }, []);

  // Expose hide and fadeOutAudio methods via ref
  useImperativeHandle(ref, () => ({
    hide: () => {
      if (animationRef.current) {
        clearTimeout(animationRef.current);
        animationRef.current = null;
      }
      setIsVisible(false);
    },
    fadeOutAudio
  }), [fadeOutAudio]);

  // Force hide when action popup appears - fade out audio
  useEffect(() => {
    if (forceHide && isVisible) {
      if (animationRef.current) {
        clearTimeout(animationRef.current);
        animationRef.current = null;
      }
      fadeOutAudio();
      setIsVisible(false);
    }
  }, [forceHide, isVisible, fadeOutAudio]);

  useEffect(() => {
    if (shouldTrigger && !isVisible && !forceHide) {
      // Alternate direction each time
      const direction = directionRef.current;
      directionRef.current = !direction;
      setFromLeft(direction);
      setIsVisible(true);
      
      // Play tumbleweed sound effect
      if (audioSettings.soundMode !== 'mute') {
        try {
          if (!audioRef.current) {
            audioRef.current = new Audio(tumbleweedSfx);
          }
          audioRef.current.currentTime = 0;
          audioRef.current.volume = 0.7;
          audioRef.current.play().catch(() => {});
        } catch (e) {
          // Ignore audio errors
        }
      }
      
      // Animation duration - smooth roll across screen (matches CSS)
      animationRef.current = window.setTimeout(() => {
        setIsVisible(false);
        onComplete();
      }, ANIMATION_DURATION);
    }
  }, [shouldTrigger, isVisible, onComplete, audioSettings.soundMode, forceHide]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (animationRef.current) {
        clearTimeout(animationRef.current);
      }
      if (fadeIntervalRef.current) {
        clearInterval(fadeIntervalRef.current);
      }
    };
  }, []);

  if (!isVisible) return null;

  return (
    <div 
      className="fixed inset-0 pointer-events-none z-30 overflow-hidden"
      aria-hidden="true"
    >
      <div
        className={`absolute ${fromLeft ? 'tumbleweed-left-to-right' : 'tumbleweed-right-to-left'}`}
        style={{
          top: '55%',
          width: '80px',
          height: '80px',
        }}
      >
        {/* SVG tumbleweed - brown desert plant ball */}
        <svg
          viewBox="0 0 100 100"
          className="w-full h-full drop-shadow-lg"
          style={{
            transform: fromLeft ? 'scaleX(-1)' : 'scaleX(1)',
          }}
        >
          {/* Main body - tangled branches */}
          <g fill="none" stroke="hsl(30, 50%, 35%)" strokeWidth="1.5" strokeLinecap="round">
            {/* Outer ring */}
            <ellipse cx="50" cy="50" rx="38" ry="35" />
            <ellipse cx="50" cy="50" rx="32" ry="28" />
            <ellipse cx="50" cy="50" rx="25" ry="22" />
            
            {/* Cross branches */}
            <path d="M20,35 Q50,55 80,30" />
            <path d="M25,65 Q55,45 75,70" />
            <path d="M15,50 Q50,40 85,50" />
            <path d="M30,20 Q45,50 35,80" />
            <path d="M70,15 Q55,50 65,85" />
            
            {/* Inner tangles */}
            <path d="M35,40 Q50,60 65,35" />
            <path d="M40,60 Q55,40 60,65" />
            <path d="M30,50 Q50,30 70,50" />
            
            {/* Spiky outer bits */}
            <line x1="12" y1="45" x2="5" y2="42" />
            <line x1="88" y1="55" x2="95" y2="58" />
            <line x1="50" y1="12" x2="52" y2="4" />
            <line x1="48" y1="88" x2="46" y2="96" />
            <line x1="22" y1="25" x2="15" y2="18" />
            <line x1="78" y1="75" x2="85" y2="82" />
            <line x1="25" y1="72" x2="18" y2="78" />
            <line x1="75" y1="28" x2="82" y2="22" />
          </g>
          
          {/* Darker inner detail */}
          <g fill="none" stroke="hsl(25, 45%, 28%)" strokeWidth="1" strokeLinecap="round">
            <ellipse cx="50" cy="50" rx="18" ry="15" />
            <path d="M40,45 Q50,55 60,45" />
            <path d="M42,55 Q50,45 58,55" />
          </g>
        </svg>
      </div>
    </div>
  );
}));
