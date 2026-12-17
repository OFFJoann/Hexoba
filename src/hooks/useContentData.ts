import { useMemo } from 'react';
import { useContent } from '../context/ContentContext';
import type { Category, Plan, Product } from '../types';

/** Configuración global del sitio (textos, navegación, contacto, SEO). */
export function useSite() {
  return useContent().content.site;
}

/** Todas las categorías, publicadas o no. Útil en el panel. */
export function useAllCategories(): Category[] {
  return useContent().content.categories;
}

/** Categorías visibles en la web pública, ordenadas. */
export function usePublishedCategories(): Category[] {
  const { categories } = useContent().content;
  return useMemo(
    () => categories.filter((category) => category.published).sort((a, b) => a.order - b.order),
    [categories],
  );
}

/** Todos los productos, publicados o no. Útil en el panel. */
export function useAllProducts(): Product[] {
  return useContent().content.products;
}

/** Productos visibles en la web pública, ordenados. */
export function usePublishedProducts(): Product[] {
  const { products } = useContent().content;
  return useMemo(
    () => products.filter((product) => product.published).sort((a, b) => a.order - b.order),
    [products],
  );
}

/** Busca un producto publicado por su slug. */
export function useProductBySlug(slug: string | undefined): Product | undefined {
  const products = usePublishedProducts();
  return useMemo(
    () => (slug ? products.find((product) => product.slug === slug) : undefined),
    [products, slug],
  );
}

/** Busca una categoría publicada por su slug. */
export function useCategoryBySlug(slug: string | undefined): Category | undefined {
  const categories = usePublishedCategories();
  return useMemo(
    () => (slug ? categories.find((category) => category.slug === slug) : undefined),
    [categories, slug],
  );
}

/** Productos destacados para el home. */
export function useFeaturedProducts(limit = 4): Product[] {
  const products = usePublishedProducts();
  return useMemo(
    () => products.filter((product) => product.featured).slice(0, limit),
    [products, limit],
  );
}

/** Productos de una categoría concreta. */
export function useProductsByCategory(categorySlug: string | undefined): Product[] {
  const products = usePublishedProducts();
  return useMemo(
    () => (categorySlug ? products.filter((product) => product.category === categorySlug) : []),
    [products, categorySlug],
  );
}

/** Relacionados: primero misma categoría, luego el resto. */
export function useRelatedProducts(product: Product | undefined, limit = 4): Product[] {
  const products = usePublishedProducts();
  return useMemo(() => {
    if (!product) return [];
    const others = products.filter((item) => item.id !== product.id);
    return [
      ...others.filter((item) => item.category === product.category),
      ...others.filter((item) => item.category !== product.category),
    ].slice(0, limit);
  }, [product, products, limit]);
}

/** Todos los paquetes, publicados o no. Útil en el panel. */
export function useAllPlans(): Plan[] {
  return useContent().content.plans;
}

/** Paquetes visibles en la web pública, ordenados. */
export function usePublishedPlans(): Plan[] {
  const { plans } = useContent().content;
  return useMemo(
    () => plans.filter((plan) => plan.published).sort((a, b) => a.order - b.order),
    [plans],
  );
}
