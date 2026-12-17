import { memo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import type { Product } from '../../types';
import { formatPrice, getDiscountPercent, imageAlt } from '../../utils/format';
import ProductImage from '../ui/ProductImage';
import './ProductCard.css';

interface ProductCardProps {
  product: Product;
}

/**
 * Tarjeta de producto enlazada a /productos/:slug.
 * Imagen con proporción uniforme (4:5), object-fit cover, lazy loading,
 * etiquetas (NUEVO / DESTACADO / PROMOCIÓN), precio y descuento.
 */
export const ProductCard = memo(function ProductCard({ product }: ProductCardProps) {
  const discount = getDiscountPercent(product.price, product.originalPrice);
  const alt = imageAlt(product.imageAlt, product.name);

  return (
    <article className="product-card">
      <Link
        to={`/productos/${product.slug}`}
        className="product-card__link"
        aria-label={`Ver ${product.name}`}
      >
        <div className="product-card__media">
          <ProductImage src={product.images[0]} alt={alt} sizes="(max-width: 640px) 90vw, 320px" />

          {product.tags.length > 0 ? (
            <ul className="product-card__tags" aria-label="Etiquetas del producto">
              {product.tags.slice(0, 2).map((tag) => (
                <li key={tag} className={`product-card__tag product-card__tag--${tag.toLowerCase()}`}>
                  {tag}
                </li>
              ))}
            </ul>
          ) : null}

          {discount > 0 ? (
            <span className="product-card__discount">-{discount}%</span>
          ) : null}

          <span className="product-card__cta" aria-hidden="true">
            Ver detalle <ArrowRight size={15} />
          </span>
        </div>

        <div className="product-card__body">
          <h3 className="product-card__name">{product.name}</h3>
          <p className="product-card__description">{product.shortDescription}</p>
          <div className="product-card__pricing">
            <span className="product-card__price">{formatPrice(product.price, product.currency)}</span>
            {product.billingPeriod ? (
              <span className="product-card__period">/ {product.billingPeriod}</span>
            ) : null}
            {product.originalPrice && product.originalPrice > product.price ? (
              <s className="product-card__old-price">
                {formatPrice(product.originalPrice, product.currency)}
              </s>
            ) : null}
          </div>
        </div>
      </Link>
    </article>
  );
});

export default ProductCard;
