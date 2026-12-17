import { useMemo, useState } from 'react';
import { PackageSearch } from 'lucide-react';
import type { Product } from '../../types';
import { usePublishedCategories } from '../../hooks/useContentData';
import { queryProducts, type CatalogQuery } from '../../utils/catalog';
import ProductFilters from './ProductFilters';
import ProductGrid from './ProductGrid';
import StateMessage from '../ui/StateMessage';
import './ProductExplorer.css';

interface ProductExplorerProps {
  /** Productos ya publicados sobre los que operar. */
  products: Product[];
  /** Si se fija una categoría (página /categoria/:slug) no se muestra el selector. */
  lockedCategory?: string;
  columns?: 3 | 4;
  emptyTitle?: string;
  emptyDescription?: string;
}

/**
 * Explorador de catálogo reutilizable: filtros + buscador + orden + cuadrícula
 * + estado vacío. Usado tanto en /productos como en /categoria/:slug.
 */
export function ProductExplorer({
  products,
  lockedCategory,
  columns = 4,
  emptyTitle = 'Sin resultados',
  emptyDescription = 'Prueba con otro término de búsqueda o quita los filtros activos.',
}: ProductExplorerProps) {
  const categories = usePublishedCategories();
  const [query, setQuery] = useState<CatalogQuery>({
    search: '',
    category: lockedCategory ?? '',
    sort: 'default',
  });

  const results = useMemo(
    () => queryProducts(products, { ...query, category: lockedCategory ?? query.category }),
    [products, query, lockedCategory],
  );

  const handleChange = (next: Partial<CatalogQuery>) => {
    setQuery((current) => ({ ...current, ...next }));
  };

  return (
    <div className="explorer">
      <ProductFilters
        categories={lockedCategory ? [] : categories}
        query={{ ...query, category: lockedCategory ?? query.category }}
        onChange={handleChange}
        resultCount={results.length}
      />

      {results.length > 0 ? (
        <ProductGrid
          products={results}
          columns={columns}
          aria-label="Productos del catálogo"
        />
      ) : (
        <StateMessage
          icon={<PackageSearch size={28} strokeWidth={1.5} />}
          title={emptyTitle}
          description={emptyDescription}
          actionLabel="Ver todo el catálogo"
          actionTo="/productos"
        />
      )}
    </div>
  );
}

export default ProductExplorer;
