import { memo, useMemo, forwardRef } from 'react';
import { Button } from '@/components/ui/button';
import { Play, BookOpen, Users } from 'lucide-react';
import { useImagePreloader } from '@/hooks/useImagePreloader';
import { useSoundEffects } from '@/hooks/useSoundEffects';

interface TitleScreenProps {
  onPlay: () => void;
  onRules: () => void;
  onMultiplayer: () => void;
}

// Memoized dust particles component with forwardRef to avoid warnings
const DustParticles = memo(forwardRef<HTMLDivElement>(function DustParticles(_, ref) {
  const particles = useMemo(() => 
    Array.from({ length: 20 }, (_, i) => ({
      id: i,
      top: `${Math.random() * 100}%`,
      left: `${Math.random() * 100}%`,
      duration: `${3 + Math.random() * 4}s`,
      delay: `${Math.random() * 2}s`,
    })), []
  );

  return (
    <div ref={ref} className="absolute inset-0 overflow-hidden pointer-events-none">
      {particles.map((p) => (
        <div
          key={p.id}
          className="absolute w-1 h-1 bg-dust/40 rounded-full will-change-transform"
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
}));

export const TitleScreen = memo(function TitleScreen({ onPlay, onRules, onMultiplayer }: TitleScreenProps) {
  // Preload card images while on title screen
  useImagePreloader();
  const { playSound, unlockAudio } = useSoundEffects();

  // Unlock audio on first interaction (fixes mobile autoplay issues)
  const handleFirstInteraction = () => {
    unlockAudio();
  };

  const handlePlay = () => {
    playSound('menu');
    onPlay();
  };

  const handleRules = () => {
    playSound('rules');
    onRules();
  };

  const handleMultiplayer = () => {
    playSound('menu');
    onMultiplayer();
  };

  return (
    <div 
      className="min-h-screen bg-gradient-to-b from-[hsl(25,50%,5%)] via-background to-[hsl(15,60%,8%)] flex flex-col items-center justify-center p-6 text-center relative overflow-hidden animate-[fade-in_0.4s_ease-out]"
      onTouchStart={handleFirstInteraction}
      onClick={handleFirstInteraction}
    >
      {/* Sunset gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-[hsl(5,80%,15%,0.3)] via-transparent to-[hsl(35,80%,20%,0.2)] pointer-events-none" />
      
      {/* Dust particles - memoized */}
      <DustParticles />

      {/* Decorative rope border top */}
      <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-transparent via-gold/40 to-transparent" />
      
      {/* Game Title */}
      <div className="mb-6 relative z-10">
        {/* Decorative wanted poster style frame */}
        <div className="absolute -inset-8 border-4 border-gold/20 rounded-sm bg-gradient-to-b from-card/50 to-card/30 -z-10" 
          style={{ 
            boxShadow: 'inset 0 0 30px rgba(0,0,0,0.5)',
            transform: 'rotate(-1deg)'
          }} 
        />
        
        <div className="relative py-4 px-8">
          <p className="font-western text-sm text-dust/80 tracking-[0.3em] mb-2">★ THE ORIGINAL ★</p>
          
          <h1 
            className="font-title text-6xl md:text-8xl text-gold mb-1 tracking-wide"
            style={{ 
              textShadow: '0 0 20px hsl(38 100% 50% / 0.5), 0 4px 8px rgba(0,0,0,0.8), 2px 2px 0 hsl(25,60%,20%)',
            }}
          >
            CARDY CARDY
          </h1>
          <h2 
            className="font-title text-4xl md:text-6xl text-primary"
            style={{ 
              textShadow: '0 0 15px hsl(18 90% 50% / 0.4), 0 3px 6px rgba(0,0,0,0.8)',
            }}
          >
            FLIP GAME
          </h2>
          
          <p className="font-western text-xs text-dust/60 tracking-[0.2em] mt-3">EST. MMXXV</p>
        </div>
      </div>

      {/* Western decorative divider */}
      <div className="flex items-center gap-3 mb-8 relative z-10">
        <div className="w-16 h-px bg-gradient-to-r from-transparent to-gold/60" />
        <div className="text-3xl" style={{ filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.8))' }}>🤠</div>
        <div className="w-16 h-px bg-gradient-to-l from-transparent to-gold/60" />
      </div>

      {/* Tagline */}
      <p className="font-western text-lg text-sand/80 mb-8 tracking-wide relative z-10"
        style={{ textShadow: '0 2px 4px rgba(0,0,0,0.8)' }}>
        The Fastest Hand in the West
      </p>

      {/* Buttons */}
      <div className="flex flex-col gap-4 w-full max-w-xs relative z-10">
        <Button
          onClick={handlePlay}
          size="lg"
          className="font-western text-2xl py-8 bg-gradient-to-b from-primary via-primary to-rust text-primary-foreground shadow-[0_4px_0_hsl(8,75%,30%),0_8px_20px_rgba(0,0,0,0.5)] border-t border-gold/30 transition-all hover:translate-y-1 hover:shadow-[0_2px_0_hsl(8,75%,30%),0_4px_10px_rgba(0,0,0,0.5)] active:translate-y-2"
          style={{ textShadow: '0 2px 4px rgba(0,0,0,0.5)' }}
        >
          <Play className="w-7 h-7 mr-3" />
          PLAY GAME
        </Button>

        <Button
          onClick={handleMultiplayer}
          size="lg"
          className="font-western text-xl py-6 bg-gradient-to-b from-gold/90 via-gold to-amber-700 text-card shadow-[0_4px_0_hsl(38,60%,30%),0_8px_20px_rgba(0,0,0,0.5)] border-t border-gold/50 transition-all hover:translate-y-1 hover:shadow-[0_2px_0_hsl(38,60%,30%),0_4px_10px_rgba(0,0,0,0.5)]"
          style={{ textShadow: '0 1px 2px rgba(0,0,0,0.3)' }}
        >
          <Users className="w-6 h-6 mr-3" />
          ONLINE GAME
        </Button>
        
        <Button
          onClick={handleRules}
          variant="outline"
          size="lg"
          className="font-western text-xl py-6 border-2 border-gold/60 text-gold bg-card/50 hover:bg-gold/20 hover:text-gold shadow-[0_4px_0_hsl(30,40%,15%),0_8px_20px_rgba(0,0,0,0.4)] transition-all hover:translate-y-1 hover:shadow-[0_2px_0_hsl(30,40%,15%),0_4px_10px_rgba(0,0,0,0.4)]"
          style={{ textShadow: '0 2px 4px rgba(0,0,0,0.5)' }}
        >
          <BookOpen className="w-6 h-6 mr-3" />
          RULES
        </Button>
      </div>

      {/* Footer */}
      <p className="mt-12 text-dust/50 text-xs text-center px-4 max-w-xs relative z-10 font-western tracking-wide">
        A wild west showdown for 2+ players
      </p>

      {/* Decorative rope border bottom */}
      <div className="absolute bottom-0 left-0 right-0 h-2 bg-gradient-to-r from-transparent via-gold/40 to-transparent" />
      
      {/* Corner decorations */}
      <div className="absolute top-4 left-4 text-gold/30 text-2xl">✦</div>
      <div className="absolute top-4 right-4 text-gold/30 text-2xl">✦</div>
      <div className="absolute bottom-4 left-4 text-gold/30 text-2xl">✦</div>
      <div className="absolute bottom-4 right-4 text-gold/30 text-2xl">✦</div>
    </div>
  );
});
