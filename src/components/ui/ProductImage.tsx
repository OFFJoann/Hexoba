import { useEffect, useState } from 'react';
import { ImageOff } from 'lucide-react';
import './ProductImage.css';

interface ProductImageProps {
  src: string | undefined;
  alt: string;
  /** 'cover' para tarjetas, 'contain' si la imagen debe verse completa. */
  fit?: 'cover' | 'contain';
  /** `loading="lazy"` por defecto; usa 'eager' en la imagen principal del hero. */
  loading?: 'lazy' | 'eager';
  sizes?: string;
  className?: string;
}

/**
 * Imagen con:
 * - lazy loading por defecto,
 * - `object-fit` configurable (sin deformar),
 * - placeholder visual si la ruta no existe o falla al cargar,
 * - texto alternativo obligatorio para accesibilidad.
 */
export function ProductImage({
  src,
  alt,
  fit = 'cover',
  loading = 'lazy',
  sizes,
  className = '',
}: ProductImageProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const style = { objectFit: fit } as const;

  if (!src || failed) {
    return (
      <div
        className={`product-image product-image--fallback ${className}`}
        role="img"
        aria-label={alt}
      >
        <ImageOff aria-hidden="true" size={26} strokeWidth={1.5} />
        <span>Imagen no disponible</span>
      </div>
    );
  }

  return (
    <img
      className={`product-image ${className}`}
      src={src}
      alt={alt}
      style={style}
      loading={loading}
      decoding="async"
      sizes={sizes}
      onError={() => setFailed(true)}
    />
  );
}

export default ProductImage;
