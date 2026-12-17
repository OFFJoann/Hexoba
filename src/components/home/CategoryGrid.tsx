import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import {
  usePublishedCategories,
  usePublishedProducts,
  useSite,
} from '../../hooks/useContentData';
import { Reveal } from '../ui/Reveal';
import SectionHeading from '../ui/SectionHeading';
import ProductImage from '../ui/ProductImage';
import './CategoryGrid.css';

/** Tarjetas visuales para navegar a cada categoría (/categoria/:slug). */
export function CategoryGrid() {
  const categories = usePublishedCategories();
  const products = usePublishedProducts();
  const site = useSite();
  const copy = site.copy ?? {};
  const home = site.home ?? {};

  return (
    <section className="section section--alt" aria-labelledby="categorias-title">
      <div className="container">
        <SectionHeading
          id="categorias-title"
          eyebrow={home.categoriesEyebrow ?? 'Categorías'}
          title={home.categoriesTitle ?? 'Explora por categoría'}
          description={home.categoriesDescription}
        />

        <ul className="category-grid">
          {categories.map((category, index) => {
            const count = products.filter((product) => product.category === category.slug).length;
            const countLabel =
              count === 1
                ? copy.categoryCountOne ?? '1 módulo'
                : (copy.categoryCountMany ?? '{count} módulos').replace('{count}', String(count));
            return (
              <Reveal as="li" key={category.id} delay={index * 0.06} className="category-grid__item">
                <Link to={`/categoria/${category.slug}`} className="category-card">
                  <span className="category-card__media">
                    <ProductImage
                      src={category.image}
                      alt={`Categoría ${category.name}`}
                      sizes="(max-width: 640px) 90vw, 300px"
                    />
                  </span>
                  <span className="category-card__body">
                    <span className="category-card__name">
                      {category.name}
                      <ArrowUpRight size={16} aria-hidden="true" />
                    </span>
                    <span className="category-card__description">{category.shortDescription}</span>
                    <span className="category-card__count">{countLabel}</span>
                  </span>
                </Link>
              </Reveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

export default CategoryGrid;
