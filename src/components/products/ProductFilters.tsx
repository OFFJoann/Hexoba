import { Search, X, SlidersHorizontal } from 'lucide-react';
import type { Category } from '../../types';
import type { CatalogQuery } from '../../utils/catalog';
import './ProductFilters.css';

interface ProductFiltersProps {
  categories: Category[];
  query: CatalogQuery;
  onChange: (next: Partial<CatalogQuery>) => void;
  /** Número de resultados actuales. */
  resultCount: number;
}

const SORT_OPTIONS: { value: CatalogQuery['sort']; label: string }[] = [
  { value: 'default', label: 'Orden destacado' },
  { value: 'price-asc', label: 'Precio: menor a mayor' },
  { value: 'price-desc', label: 'Precio: mayor a menor' },
  { value: 'name-asc', label: 'Nombre A → Z' },
];

/**
 * Barra de filtros del catálogo: búsqueda por nombre, filtros por categoría
 * y ordenación. Todo controlado desde la página que lo renderiza.
 */
export function ProductFilters({ categories, query, onChange, resultCount }: ProductFiltersProps) {
  const hasQuery = query.search.trim().length > 0 || query.category !== '';

  return (
    <div className="filters">
      <div className="filters__row">
        <div className="filters__search">
          <Search size={17} aria-hidden="true" />
          <label htmlFor="catalog-search" className="visually-hidden">
            Buscar productos por nombre
          </label>
          <input
            id="catalog-search"
            type="search"
            placeholder="Buscar por nombre…"
            value={query.search}
            onChange={(event) => onChange({ search: event.target.value })}
            autoComplete="off"
          />
          {query.search ? (
            <button
              type="button"
              className="filters__clear"
              onClick={() => onChange({ search: '' })}
              aria-label="Limpiar búsqueda"
            >
              <X size={15} />
            </button>
          ) : null}
        </div>

        <div className="filters__sort">
          <SlidersHorizontal size={16} aria-hidden="true" />
          <label htmlFor="catalog-sort" className="visually-hidden">
            Ordenar productos
          </label>
          <select
            id="catalog-sort"
            value={query.sort}
            onChange={(event) => onChange({ sort: event.target.value as CatalogQuery['sort'] })}
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {categories.length > 0 ? (
        <div className="filters__chips" role="group" aria-label="Filtrar por categoría">
          <button
            type="button"
            className={`filters__chip ${query.category === '' ? 'is-active' : ''}`}
            aria-pressed={query.category === ''}
            onClick={() => onChange({ category: '' })}
          >
            Todas
          </button>
          {categories.map((category) => (
            <button
              key={category.slug}
              type="button"
              className={`filters__chip ${query.category === category.slug ? 'is-active' : ''}`}
              aria-pressed={query.category === category.slug}
              onClick={() => onChange({ category: category.slug })}
            >
              {category.name}
            </button>
          ))}
        </div>
      ) : null}

      <p className="filters__count" role="status" aria-live="polite">
        {resultCount === 1 ? '1 producto encontrado' : `${resultCount} productos encontrados`}
        {hasQuery ? (
          <button type="button" className="filters__reset" onClick={() => onChange({ search: '', category: '', sort: 'default' })}>
            Limpiar filtros
          </button>
        ) : null}
      </p>
    </div>
  );
}

export default ProductFilters;
