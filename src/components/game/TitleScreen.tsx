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
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center">
      {/* Game Title */}
      <div className="mb-12">
        <h1 className="font-title text-4xl md:text-6xl text-gold mb-2 tracking-wide">
          CARDY CARDY
        </h1>
        <h2 className="font-title text-3xl md:text-5xl text-primary">
          FLIP GAME
        </h2>
      </div>

      {/* Decorative Element */}
      <div className="w-32 h-1 bg-gradient-to-r from-transparent via-gold to-transparent mb-12" />

      {/* Buttons */}
      <div className="flex flex-col gap-4 w-full max-w-xs">
        <Button
          onClick={onPlay}
          size="lg"
          className="font-western text-xl py-8 bg-primary hover:bg-primary/90 text-primary-foreground"
        >
          <Play className="w-6 h-6 mr-3" />
          PLAY
        </Button>
        
        <Button
          onClick={onRules}
          variant="outline"
          size="lg"
          className="font-western text-xl py-8 border-gold text-gold hover:bg-gold/10"
        >
          <BookOpen className="w-6 h-6 mr-3" />
          RULES
        </Button>
      </div>

      {/* Footer */}
      <p className="mt-16 text-muted-foreground text-sm text-center px-4 max-w-xs">
        The fast flipping card game that tests who has the fastest hand in the West!
      </p>
    </div>
  );
}
