import React from 'react';
import { useLazyImage } from '../hooks/useLazyImage';

/**
 * Lazy Loading Image Component
 * Loads images only when they're about to enter viewport
 * Improves initial page load performance
 */
const LazyImage = React.memo(({ src, alt, className = '', placeholder = 'bg-gray-200' }) => {
  const { imageSrc, isLoaded, ref } = useLazyImage(src, placeholder);

  return (
    <div ref={ref} className={`${className} ${!isLoaded ? placeholder : ''} transition-opacity duration-300`}>
      <img
        src={imageSrc}
        alt={alt}
        className={`w-full h-full object-cover ${isLoaded ? 'opacity-100' : 'opacity-0'} transition-opacity duration-300`}
        loading="lazy"
      />
    </div>
  );
});

LazyImage.displayName = 'LazyImage';

export default LazyImage;
