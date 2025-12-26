import { useEffect, useState, useRef } from 'react';
import tumbleweedImg from '@/assets/tumbleweed.png';

interface TumbleweedProps {
  lastActivityTime: number;
}

export function Tumbleweed({ lastActivityTime }: TumbleweedProps) {
  const [isRolling, setIsRolling] = useState(false);
  const [direction, setDirection] = useState<'left' | 'right'>('right');
  const [animationKey, setAnimationKey] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    // Create audio element for wind sound
    audioRef.current = new Audio('https://assets.mixkit.co/active_storage/sfx/2432/2432-preview.mp3');
    audioRef.current.volume = 0.3;
    
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    // Clear existing timer
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    // Reset rolling state when activity happens
    setIsRolling(false);

    // Set timer for first tumbleweed (5 seconds)
    timerRef.current = setTimeout(() => {
      setDirection('right');
      setAnimationKey(prev => prev + 1);
      setIsRolling(true);
      audioRef.current?.play().catch(() => {});

      // Set timer for second tumbleweed (another 5 seconds)
      timerRef.current = setTimeout(() => {
        setDirection('left');
        setAnimationKey(prev => prev + 1);
        setIsRolling(true);
        audioRef.current?.play().catch(() => {});
      }, 5000);
    }, 5000);

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [lastActivityTime]);

  // Hide after animation completes
  useEffect(() => {
    if (isRolling) {
      const hideTimer = setTimeout(() => {
        setIsRolling(false);
      }, 3000); // Animation duration
      return () => clearTimeout(hideTimer);
    }
  }, [isRolling, animationKey]);

  if (!isRolling) return null;

  return (
    <div 
      key={animationKey}
      className="fixed pointer-events-none z-50"
      style={{
        top: '50%',
        animation: direction === 'right' 
          ? 'tumbleweed-roll-right 3s linear forwards'
          : 'tumbleweed-roll-left 3s linear forwards',
      }}
    >
      <img 
        src={tumbleweedImg} 
        alt="Tumbleweed" 
        className="w-16 h-16 opacity-80"
        style={{
          animation: direction === 'right'
            ? 'tumbleweed-spin 0.5s linear infinite'
            : 'tumbleweed-spin-reverse 0.5s linear infinite',
        }}
      />
    </div>
  );
}
