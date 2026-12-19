import { useEffect, useState } from 'react';
import { createFoodFallbackSvg, getFoodImage } from '../assets/foodImages';

export default function FoodImage({
  src,
  category = 'Food',
  foodName = 'Fresh Food',
  alt,
  className = '',
  style
}) {
  const resolvedPrimary = src || getFoodImage(category, foodName);
  const fallback = createFoodFallbackSvg(foodName, category);
  const [currentSrc, setCurrentSrc] = useState(resolvedPrimary);

  useEffect(() => {
    setCurrentSrc(src || getFoodImage(category, foodName));
  }, [src, category, foodName]);

  return (
    <img
      src={currentSrc}
      alt={alt || foodName}
      className={className}
      style={style}
      onError={() => {
        if (currentSrc !== fallback) {
          setCurrentSrc(fallback);
        }
      }}
    />
  );
}
