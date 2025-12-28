import { useEffect, useState } from 'react';

// Big card images (for popups)
import cardBack from '@/assets/cards/back.png';
import drawCard from '@/assets/cards/draw.png';
import drinkCard from '@/assets/cards/drink.png';
import stickemCard from '@/assets/cards/stickem.png';
import lassoCard from '@/assets/cards/lasso.png';
import rideCard from '@/assets/cards/ride.png';
import pathwayCard from '@/assets/cards/pathway.png';
import sheriffCard from '@/assets/cards/sheriff.png';

// Small card images (for game board)
import cardBackSmall from '@/assets/cards/small/back.png';
import drawCardSmall from '@/assets/cards/small/draw.png';
import drinkCardSmall from '@/assets/cards/small/drink.png';
import stickemCardSmall from '@/assets/cards/small/stickem.png';
import lassoCardSmall from '@/assets/cards/small/lasso.png';
import rideCardSmall from '@/assets/cards/small/ride.png';
import pathwayCardSmall from '@/assets/cards/small/pathway.png';
import sheriffCardSmall from '@/assets/cards/small/sheriff.png';

const ALL_CARD_IMAGES = [
  // Big cards
  cardBack,
  drawCard,
  drinkCard,
  stickemCard,
  lassoCard,
  rideCard,
  pathwayCard,
  sheriffCard,
  // Small cards
  cardBackSmall,
  drawCardSmall,
  drinkCardSmall,
  stickemCardSmall,
  lassoCardSmall,
  rideCardSmall,
  pathwayCardSmall,
  sheriffCardSmall,
];

export function useImagePreloader() {
  const [imagesLoaded, setImagesLoaded] = useState(false);
  const [loadProgress, setLoadProgress] = useState(0);

  useEffect(() => {
    let loadedCount = 0;
    const totalImages = ALL_CARD_IMAGES.length;

    // Use decode() to ensure images are fully decoded and ready to render
    const preloadImage = (src: string): Promise<void> => {
      return new Promise((resolve) => {
        const img = new Image();
        img.onload = async () => {
          // Wait for the image to be fully decoded (ready for rendering)
          try {
            await img.decode();
          } catch {
            // decode() may fail on some browsers, continue anyway
          }
          loadedCount++;
          setLoadProgress(Math.round((loadedCount / totalImages) * 100));
          resolve();
        };
        img.onerror = () => {
          loadedCount++;
          setLoadProgress(Math.round((loadedCount / totalImages) * 100));
          resolve(); // Resolve anyway to not block
        };
        img.src = src;
      });
    };

    Promise.all(ALL_CARD_IMAGES.map(preloadImage)).then(() => {
      setImagesLoaded(true);
    });
  }, []);

  return { imagesLoaded, loadProgress };
}

export { ALL_CARD_IMAGES };
