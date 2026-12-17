import type { Product } from '../types';

export interface CatalogQuery {
  search: string;
  category: string;
  sort: 'default' | 'price-asc' | 'price-desc' | 'name-asc';
}

/**
 * Filtra y ordena el catálogo. Usado por /productos y /categoria/:slug.
 * - `search` compara contra nombre, descripción corta y etiquetas.
 * - `category` ('' = todas) filtra por slug de categoría.
 */
export function queryProducts(products: Product[], query: CatalogQuery): Product[] {
  const term = query.search.trim().toLowerCase();

  let result = products.filter((product) => {
    const matchesCategory = query.category === '' || product.category === query.category;
    if (!matchesCategory) return false;
    if (!term) return true;
    const haystack = [product.name, product.shortDescription, ...product.tags]
      .join(' ')
      .toLowerCase();
    return haystack.includes(term);
  });

  switch (query.sort) {
    case 'price-asc':
      result = [...result].sort((a, b) => a.price - b.price);
      break;
    case 'price-desc':
      result = [...result].sort((a, b) => b.price - a.price);
      break;
    case 'name-asc':
      result = [...result].sort((a, b) => a.name.localeCompare(b.name, 'es'));
      break;
    default:
      result = [...result].sort((a, b) => a.order - b.order);
  }

  return result;
}
