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
  // Transparent side-profile cutouts use WebP directly to preserve alpha cleanly across browsers;
  // opaque 3/4 studio and landscape images serve AVIF with WebP fallback.
  const avifSrc =
    src.endsWith('.webp') && !src.includes('-side.webp')
      ? src.replace(/\.webp$/, '.avif')
      : null;

  return (
    <picture className="contents">
      {avifSrc && <source type="image/avif" srcSet={avifSrc} sizes={sizes} />}
      {src.endsWith('.webp') && <source type="image/webp" srcSet={src} sizes={sizes} />}
      <img
        src={src}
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
