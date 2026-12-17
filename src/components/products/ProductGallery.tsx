import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X, ZoomIn } from 'lucide-react';
import ProductImage from '../ui/ProductImage';
import { imageAlt } from '../../utils/format';
import { useBodyScrollLock, useEscapeKey } from '../../hooks/useUi';
import './ProductGallery.css';

interface ProductGalleryProps {
  images: string[];
  name: string;
  alt?: string;
}

/**
 * Galería de producto:
 * - imagen principal + miniaturas para cambiar de vista,
 * - vista ampliada (lightbox) con navegación por teclado,
 * - navegación con flechas ← →,
 * - cierre con Escape o clic en el fondo.
 */
export function ProductGallery({ images, name, alt }: ProductGalleryProps) {
  const gallery = images.length > 0 ? images : [''];
  const [index, setIndex] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const thumbsRef = useRef<HTMLUListElement>(null);
  const altText = imageAlt(alt, name);

  const goTo = (next: number) => {
    const total = gallery.length;
    setIndex(((next % total) + total) % total);
  };

  useBodyScrollLock(zoomed);
  useEscapeKey(zoomed, () => setZoomed(false));

  useEffect(() => {
    if (!zoomed) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') goTo(index + 1);
      if (event.key === 'ArrowLeft') goTo(index - 1);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [zoomed, index, gallery.length]);

  useEffect(() => {
    const active = thumbsRef.current?.querySelector<HTMLButtonElement>('[data-active="true"]');
    active?.scrollIntoView({ block: 'nearest', inline: 'center' });
  }, [index]);

  return (
    <div className="gallery">
      <div className="gallery__stage">
        <button
          type="button"
          className="gallery__zoom"
          onClick={() => setZoomed(true)}
          aria-label={`Ampliar imagen de ${name}`}
        >
          <ProductImage src={gallery[index]} alt={altText} fit="cover" loading="eager" />
          <span className="gallery__zoom-hint" aria-hidden="true">
            <ZoomIn size={16} /> Ampliar
          </span>
        </button>

        {gallery.length > 1 ? (
          <>
            <button
              type="button"
              className="gallery__nav gallery__nav--prev"
              onClick={() => goTo(index - 1)}
              aria-label="Imagen anterior"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              type="button"
              className="gallery__nav gallery__nav--next"
              onClick={() => goTo(index + 1)}
              aria-label="Imagen siguiente"
            >
              <ChevronRight size={20} />
            </button>
          </>
        ) : null}
      </div>

      {gallery.length > 1 ? (
        <ul className="gallery__thumbs" ref={thumbsRef} aria-label="Miniaturas del producto">
          {gallery.map((image, thumbIndex) => (
            <li key={`${image}-${thumbIndex}`}>
              <button
                type="button"
                data-active={thumbIndex === index}
                className={`gallery__thumb ${thumbIndex === index ? 'is-active' : ''}`}
                onClick={() => setIndex(thumbIndex)}
                aria-label={`Ver imagen ${thumbIndex + 1} de ${gallery.length}`}
                aria-current={thumbIndex === index}
              >
                <ProductImage src={image} alt={`${name}, vista ${thumbIndex + 1}`} />
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      {zoomed ? (
        <div
          className="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`Vista ampliada de ${name}`}
          onClick={(event) => {
            if (event.target === event.currentTarget) setZoomed(false);
          }}
        >
          <button
            type="button"
            className="lightbox__close"
            onClick={() => setZoomed(false)}
            aria-label="Cerrar vista ampliada"
          >
            <X size={22} />
          </button>

          <div className="lightbox__content">
            <ProductImage
              src={gallery[index]}
              alt={`${altText} (ampliada)`}
              fit="contain"
              loading="eager"
            />
          </div>

          {gallery.length > 1 ? (
            <div className="lightbox__controls">
              <button type="button" onClick={() => goTo(index - 1)} aria-label="Imagen anterior">
                <ChevronLeft size={22} />
              </button>
              <span aria-live="polite">
                {index + 1} / {gallery.length}
              </span>
              <button type="button" onClick={() => goTo(index + 1)} aria-label="Imagen siguiente">
                <ChevronRight size={22} />
              </button>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

export default ProductGallery;
