import type { Category } from '../types';
import seed from '../../data/seed.json' with { type: 'json' };

/** Categorías iniciales (fallback). Adminístralas desde /admin → Categorías. */
export const categories = seed.categories as unknown as Category[];

/** Devuelve una categoría por su slug. */
export function getCategoryBySlug(slug: string): Category | undefined {
  return categories.find((category) => category.slug === slug);
}

/** Devuelve las categorías publicadas, ordenadas. */
export function getPublishedCategories(): Category[] {
  return categories.filter((category) => category.published).sort((a, b) => a.order - b.order);
}
