import ProductCard from './ProductCard';
import type { Product } from '../../types';
import './ProductGrid.css';

interface ProductGridProps {
  products: Product[];
  /** Columnas en escritorio: 3 o 4. */
  columns?: 3 | 4;
  'aria-label'?: string;
}

/** Cuadrícula responsiva de productos. Vacío → devuelve null (usa StateMessage). */
export function ProductGrid({ products, columns = 4, ...rest }: ProductGridProps) {
  if (products.length === 0) return null;

  return (
    <div
      className={`product-grid product-grid--${columns}`}
      role="list"
      aria-label={rest['aria-label'] ?? 'Lista de productos'}
    >
      {products.map((product) => (
        <div role="listitem" key={product.id} className="product-grid__item">
          <ProductCard product={product} />
        </div>
      ))}
    </div>
  );
}

export default ProductGrid;
