import { Button } from '@/components/ui/button';
import { Play, BookOpen } from 'lucide-react';
import { useImagePreloader } from '@/hooks/useImagePreloader';

interface TitleScreenProps {
  onPlay: () => void;
  onRules: () => void;
}

export function TitleScreen({ onPlay, onRules }: TitleScreenProps) {
  // Preload card images while on title screen
  const { imagesLoaded, loadProgress } = useImagePreloader();

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-secondary/30 to-background flex flex-col items-center justify-center p-6 text-center relative overflow-hidden">
      {/* Background decorative elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-10 left-10 w-32 h-32 bg-gold/10 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-10 w-48 h-48 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute top-1/3 right-1/4 w-24 h-24 bg-accent/10 rounded-full blur-2xl" />
      </div>

      {/* Animated stars/sparkles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-gold rounded-full animate-pulse"
            style={{
              top: `${15 + i * 15}%`,
              left: `${10 + i * 15}%`,
              animationDelay: `${i * 0.3}s`,
              opacity: 0.6,
            }}
          />
        ))}
      </div>

      {/* Game Title */}
      <div className="mb-8 relative z-10">
        <div className="relative">
          <h1 className="font-title text-5xl md:text-7xl text-gold mb-2 tracking-wide drop-shadow-[0_4px_8px_rgba(0,0,0,0.5)] animate-pulse" style={{ animationDuration: '3s' }}>
            CARDY CARDY
          </h1>
          <div className="absolute inset-0 text-5xl md:text-7xl font-title text-gold/20 blur-sm -z-10">
            CARDY CARDY
          </div>
        </div>
        <h2 className="font-title text-4xl md:text-6xl text-primary drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]">
          FLIP GAME
        </h2>
      </div>

      {/* Decorative western divider */}
      <div className="flex items-center gap-4 mb-10 relative z-10">
        <div className="w-12 h-0.5 bg-gradient-to-r from-transparent to-gold" />
        <div className="text-gold text-2xl">🤠</div>
        <div className="w-12 h-0.5 bg-gradient-to-l from-transparent to-gold" />
      </div>

      {/* Buttons */}
      <div className="flex flex-col gap-4 w-full max-w-xs relative z-10">
        <Button
          onClick={onPlay}
          size="lg"
          className="font-western text-2xl py-8 bg-gradient-to-r from-primary via-primary to-rust hover:from-primary/90 hover:to-rust/90 text-primary-foreground shadow-lg shadow-primary/30 border-2 border-gold/30 transition-all hover:scale-105 hover:shadow-xl hover:shadow-primary/40"
        >
          <Play className="w-7 h-7 mr-3" />
          PLAY
        </Button>
        
        <Button
          onClick={onRules}
          variant="outline"
          size="lg"
          className="font-western text-2xl py-8 border-2 border-gold text-gold hover:bg-gold/20 hover:text-gold shadow-lg shadow-gold/10 transition-all hover:scale-105"
        >
          <BookOpen className="w-7 h-7 mr-3" />
          RULES
        </Button>
      </div>

      {/* Footer */}
      <p className="mt-12 text-muted-foreground text-sm text-center px-4 max-w-xs relative z-10">
        The fast flipping card game that tests who has the fastest hand in the West!
      </p>

      {/* Bottom decorative border */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-gold/50 to-transparent" />
    </div>
  );
}