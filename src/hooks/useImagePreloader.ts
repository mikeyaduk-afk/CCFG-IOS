import { useEffect, useState } from 'react';

// JPG versions for game board
import cardBack from '@/assets/cards/back.jpg';
import drawCard from '@/assets/cards/draw.jpg';
import drinkCard from '@/assets/cards/drink.jpg';
import stickemCard from '@/assets/cards/stickem.jpg';
import lassoCard from '@/assets/cards/lasso.jpg';
import rideCard from '@/assets/cards/ride.jpg';
import pathwayCard from '@/assets/cards/pathway.jpg';
import sheriffCard from '@/assets/cards/sheriff.jpg';

// PNG versions for fullscreen action reveal
import drawCardPng from '@/assets/cards/draw.png';
import drinkCardPng from '@/assets/cards/drink.png';
import stickemCardPng from '@/assets/cards/stickem.png';
import lassoCardPng from '@/assets/cards/lasso.png';
import rideCardPng from '@/assets/cards/ride.png';
import sheriffCardPng from '@/assets/cards/sheriff.png';

const ALL_CARD_IMAGES = [
  cardBack,
  drawCard,
  drinkCard,
  stickemCard,
  lassoCard,
  rideCard,
  pathwayCard,
  sheriffCard,
  // PNG versions for fullscreen
  drawCardPng,
  drinkCardPng,
  stickemCardPng,
  lassoCardPng,
  rideCardPng,
  sheriffCardPng,
];

export function useImagePreloader() {
  const [imagesLoaded, setImagesLoaded] = useState(false);
  const [loadProgress, setLoadProgress] = useState(0);

  useEffect(() => {
    let loadedCount = 0;
    const totalImages = ALL_CARD_IMAGES.length;

    const preloadImage = (src: string): Promise<void> => {
      return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => {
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
