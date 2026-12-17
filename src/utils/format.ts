import type { CurrencyCode } from '../types';

/** Formatea un precio según la moneda del producto. Ej: $ 89.900 */
export function formatPrice(value: number, currency: CurrencyCode = 'COP'): string {
  if (typeof value !== 'number' || Number.isNaN(value)) return '—';
  try {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency,
      maximumFractionDigits: currency === 'COP' ? 0 : 2,
      minimumFractionDigits: 0,
    }).format(value);
  } catch {
    return `${value.toLocaleString('es-CO')} ${currency}`;
  }
}

/** Porcentaje de descuento redondeado. Devuelve 0 si no aplica. */
export function getDiscountPercent(price: number, originalPrice?: number): number {
  if (!originalPrice || originalPrice <= price) return 0;
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}

/** Texto alternativo de imagen: usa el custom o el nombre del producto. */
export function imageAlt(base: string | undefined, name: string): string {
  return base && base.trim().length > 0 ? base : name;
}

export type VideoEmbed =
  | { kind: 'youtube' | 'vimeo'; embedUrl: string }
  | { kind: 'file'; src: string }
  | { kind: 'link'; href: string };

/** Convierte una URL de video (YouTube/Vimeo/archivo) en datos de embebido. */
export function getVideoEmbed(rawUrl: string | undefined): VideoEmbed | null {
  const url = (rawUrl || '').trim();
  if (!url) return null;

  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }
  if (!['http:', 'https:'].includes(parsed.protocol)) return null;

  const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
  const path = parsed.pathname;

  // YouTube
  if (host === 'youtu.be') {
    const id = path.split('/').filter(Boolean)[0];
    if (id) return { kind: 'youtube', embedUrl: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}` };
  }
  if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
    if (path.startsWith('/embed/')) {
      const id = path.split('/')[2];
      if (id) return { kind: 'youtube', embedUrl: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}` };
    }
    const v = parsed.searchParams.get('v');
    if (v) return { kind: 'youtube', embedUrl: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(v)}` };
    if (path.startsWith('/shorts/')) {
      const id = path.split('/')[2];
      if (id) return { kind: 'youtube', embedUrl: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}` };
    }
  }

  // Vimeo
  if (host === 'vimeo.com' || host === 'player.vimeo.com') {
    const match = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
    if (match?.[1]) return { kind: 'vimeo', embedUrl: `https://player.vimeo.com/video/${match[1]}` };
  }

  // Archivo de video directo
  if (/\.(mp4|webm|ogg)(\?|#|$)/i.test(path)) {
    return { kind: 'file', src: url };
  }

  // Fallback: enlace externo válido
  return { kind: 'link', href: url };
}
