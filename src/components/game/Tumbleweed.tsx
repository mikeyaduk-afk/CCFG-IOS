import { memo, useEffect, useState, useRef, useImperativeHandle, forwardRef } from 'react';
import tumbleweedImg from '@/assets/tumbleweed.png';
import rideSfx from '@/assets/sfx/ride.wav';
import { AudioSettings } from '@/types/game';

interface TumbleweedProps {
  shouldTrigger: boolean;
  onComplete: () => void;
  audioSettings: AudioSettings;
  forceHide?: boolean;
}

export interface TumbleweedRef {
  hide: () => void;
}

export const Tumbleweed = memo(forwardRef<TumbleweedRef, TumbleweedProps>(function Tumbleweed(
  { shouldTrigger, onComplete, audioSettings, forceHide },
  ref
) {
  const [isVisible, setIsVisible] = useState(false);
  const [fromLeft, setFromLeft] = useState(false);
  const animationRef = useRef<number | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const directionRef = useRef(false); // false = right to left, true = left to right

  // Expose hide method via ref
  useImperativeHandle(ref, () => ({
    hide: () => {
      if (animationRef.current) {
        clearTimeout(animationRef.current);
        animationRef.current = null;
      }
      setIsVisible(false);
    }
  }), []);

  // Force hide when action popup appears
  useEffect(() => {
    if (forceHide && isVisible) {
      if (animationRef.current) {
        clearTimeout(animationRef.current);
        animationRef.current = null;
      }
      setIsVisible(false);
    }
  }, [forceHide, isVisible]);

  useEffect(() => {
    if (shouldTrigger && !isVisible && !forceHide) {
      // Alternate direction each time
      const direction = directionRef.current;
      directionRef.current = !direction;
      setFromLeft(direction);
      setIsVisible(true);
      
      // Play sound effect (using ride as wind-like sound)
      if (audioSettings.soundMode !== 'mute') {
        try {
          if (!audioRef.current) {
            audioRef.current = new Audio(rideSfx);
          }
          audioRef.current.currentTime = 0;
          audioRef.current.volume = 0.3;
          audioRef.current.play().catch(() => {});
        } catch (e) {
          // Ignore audio errors
        }
      }
      
      // Animation duration - slow roll across screen (matches CSS)
      animationRef.current = window.setTimeout(() => {
        setIsVisible(false);
        onComplete();
      }, 6000);
    }
  }, [shouldTrigger, isVisible, onComplete, audioSettings.soundMode, forceHide]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (animationRef.current) {
        clearTimeout(animationRef.current);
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
          width: '100px',
          height: '100px',
        }}
      >
        <img
          src={tumbleweedImg}
          alt=""
          className="w-full h-full object-contain drop-shadow-lg"
          style={{
            transform: fromLeft ? 'scaleX(-1)' : 'scaleX(1)',
            filter: 'sepia(30%) saturate(80%) brightness(90%)',
          }}
        />
      </div>
    </div>
  );
}));
