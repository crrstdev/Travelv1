import React from 'react';

interface VehiclePictureProps {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  className?: string;
  loading?: 'eager' | 'lazy';
  decoding?: 'async' | 'sync' | 'auto';
  fetchPriority?: 'high' | 'low' | 'auto';
  sizes?: string;
}

const AVIF_AVAILABLE_SOURCES = new Set([
  '/src/assets/vehicles/alphard-malang.webp',
  '/src/assets/vehicles/alphard-threequarter.webp',
  '/src/assets/vehicles/avanza-malang.webp',
  '/src/assets/vehicles/avanza-threequarter.webp',
  '/src/assets/vehicles/fortuner-threequarter.webp',
  '/src/assets/vehicles/hero-bromo-road.webp',
  '/src/assets/vehicles/hiace-commuter-malang.webp',
  '/src/assets/vehicles/hiace-premio-luxury-side.webp',
  '/src/assets/vehicles/hiace-premio-luxury-threequarter.webp',
  '/src/assets/vehicles/hiace-premio-malang.webp',
  '/src/assets/vehicles/hiace-premio-threequarter.webp',
  '/src/assets/vehicles/honda-brio-side.webp',
  '/src/assets/vehicles/honda-brio-threequarter.webp',
  '/src/assets/vehicles/innova-reborn-malang.webp',
  '/src/assets/vehicles/innova-reborn-threequarter.webp',
  '/src/assets/vehicles/innova-zenix-malang.webp',
]);

/**
 * Renders AVIF + WebP <picture> markup for any /src/assets/vehicles/*.webp asset
 * with explicit dimensions and safe fallback for Core Web Vitals optimization.
 */
export const VehiclePicture: React.FC<VehiclePictureProps> = ({
  src,
  alt,
  width,
  height,
  className,
  loading = 'lazy',
  decoding = 'async',
  fetchPriority,
  sizes,
}) => {
  const avifSrc = AVIF_AVAILABLE_SOURCES.has(src)
    ? src.replace(/\.webp$/, '.avif')
    : null;
  const isStudioSide = src.endsWith('-studio-side.webp');
  const fallbackSrc = isStudioSide ? src.replace(/\.webp$/, '.jpg') : src;

  return (
    <picture className="contents">
      {avifSrc && <source type="image/avif" srcSet={avifSrc} sizes={sizes} />}
      {src.endsWith('.webp') && <source type="image/webp" srcSet={src} sizes={sizes} />}
      <img
        src={fallbackSrc}
        alt={alt}
        width={width}
        height={height}
        loading={loading}
        decoding={decoding}
        fetchPriority={fetchPriority}
        draggable={false}
        referrerPolicy="no-referrer"
        className={className}
      />
    </picture>
  );
};
