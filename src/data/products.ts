import type { Product } from '../types';
import seed from '../../data/seed.json' with { type: 'json' };

/** Productos iniciales (fallback). Adminístralos desde /admin → Productos. */
export const products = seed.products as unknown as Product[];

/** Devuelve los productos publicados, ordenados. */
export function getPublishedProducts(): Product[] {
  return products.filter((product) => product.published).sort((a, b) => a.order - b.order);
}

/** Busca un producto publicado por slug. */
export function getProductBySlug(slug: string): Product | undefined {
  return products.find((product) => product.slug === slug && product.published);
}

/** Productos destacados del home. */
export function getFeaturedProducts(limit = 4): Product[] {
  return getPublishedProducts()
    .filter((product) => product.featured)
    .slice(0, limit);
}

/** Productos de una categoría. */
export function getProductsByCategory(categorySlug: string): Product[] {
  return getPublishedProducts().filter((product) => product.category === categorySlug);
}

/** Relacionados: primero los de la misma categoría, luego el resto. */
export function getRelatedProducts(product: Product, limit = 4): Product[] {
  const published = getPublishedProducts().filter((item) => item.id !== product.id);
  const sameCategory = published.filter((item) => item.category === product.category);
  const others = published.filter((item) => item.category !== product.category);
  return [...sameCategory, ...others].slice(0, limit);
}
