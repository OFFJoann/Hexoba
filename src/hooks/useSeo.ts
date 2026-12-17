import { useEffect } from 'react';
import { useSite } from './useContentData';

export interface SeoOptions {
  title?: string;
  description?: string;
  image?: string;
  canonicalPath?: string;
  keywords?: string[];
  /** Objeto JSON-LD válido (schema.org). Se serializa tal cual. */
  jsonLd?: Record<string, unknown> | null;
}

function upsertMeta(selector: string, attrs: Record<string, string>): void {
  const existing = document.head.querySelector<HTMLMetaElement>(selector);
  const el = existing ?? document.createElement('meta');
  Object.entries(attrs).forEach(([key, value]) => el.setAttribute(key, value));
  if (!existing) document.head.appendChild(el);
}

function upsertLink(rel: string, href: string): void {
  const selector = `link[rel="${rel}"]`;
  const existing = document.head.querySelector<HTMLLinkElement>(selector);
  const el = existing ?? document.createElement('link');
  el.setAttribute('rel', rel);
  el.setAttribute('href', href);
  if (!existing) document.head.appendChild(el);
}

/**
 * Actualiza título, meta description, Open Graph, Twitter Card,
 * canonical, keywords y JSON-LD de la página actual.
 * El contenido por defecto sale de `siteConfig.seo`.
 */
export function useSeo(options: SeoOptions): void {
  const { title, description, image, canonicalPath, keywords, jsonLd } = options;
  const site = useSite();

  useEffect(() => {
    const fullTitle = title ?? site.seo.title ?? site.name;
    const fullDescription = description ?? site.seo.description ?? site.description;
    const siteImage = image ?? site.seo.image ?? '';
    const absoluteImage = siteImage.startsWith('http') ? siteImage : `${site.url}${siteImage}`;
    const canonical = `${site.url}${canonicalPath ?? ''}`;

    document.title = fullTitle;

    upsertMeta('meta[name="description"]', { name: 'description', content: fullDescription });
    if (keywords && keywords.length > 0) {
      upsertMeta('meta[name="keywords"]', { name: 'keywords', content: keywords.join(', ') });
    }

    upsertMeta('meta[property="og:title"]', { property: 'og:title', content: fullTitle });
    upsertMeta('meta[property="og:description"]', {
      property: 'og:description',
      content: fullDescription,
    });
    upsertMeta('meta[property="og:type"]', { property: 'og:type', content: 'website' });
    upsertMeta('meta[property="og:url"]', { property: 'og:url', content: canonical });
    upsertMeta('meta[property="og:site_name"]', { property: 'og:site_name', content: site.name });
    upsertMeta('meta[property="og:locale"]', { property: 'og:locale', content: site.locale });
    if (siteImage) {
      upsertMeta('meta[property="og:image"]', { property: 'og:image', content: absoluteImage });
    }

    upsertMeta('meta[name="twitter:card"]', { name: 'twitter:card', content: 'summary_large_image' });
    upsertMeta('meta[name="twitter:title"]', { name: 'twitter:title', content: fullTitle });
    upsertMeta('meta[name="twitter:description"]', {
      name: 'twitter:description',
      content: fullDescription,
    });
    if (siteImage) {
      upsertMeta('meta[name="twitter:image"]', { name: 'twitter:image', content: absoluteImage });
    }

    upsertLink('canonical', canonical);

    const previous = document.getElementById('page-json-ld');
    if (previous) previous.remove();
    if (jsonLd) {
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.id = 'page-json-ld';
      script.textContent = JSON.stringify(jsonLd);
      document.head.appendChild(script);
    }
  }, [title, description, image, canonicalPath, keywords, jsonLd, site]);
}
