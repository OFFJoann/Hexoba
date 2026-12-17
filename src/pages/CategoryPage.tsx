import { Link, useParams } from 'react-router-dom';
import {
  useCategoryBySlug,
  useProductsByCategory,
  usePublishedCategories,
  useSite,
} from '../hooks/useContentData';
import { useSeo } from '../hooks/useSeo';
import PageHeader from '../components/layout/PageHeader';
import ProductExplorer from '../components/products/ProductExplorer';
import StateMessage from '../components/ui/StateMessage';
import { Layers } from 'lucide-react';
import './CategoryPage.css';

/** Página de categoría (/categoria/:slug) con los productos filtrados. */
export function CategoryPage() {
  const { slug = '' } = useParams();
  const site = useSite();
  const copy = site.copy ?? {};
  const category = useCategoryBySlug(slug);
  const categoryList = usePublishedCategories();
  const products = useProductsByCategory(category?.slug);
  const exists = Boolean(category && category.published);

  const fill = (text = '', values: Record<string, string> = {}) =>
    text.replace(/\{(\w+)\}/g, (_, key: string) => values[key] ?? '');

  useSeo({
    title: category?.seo?.title ?? `${category?.name ?? 'Categoría'} | ${site.name}`,
    description:
      category?.seo?.description ??
      fill(copy.categoryDescription, { name: category?.name ?? '', site: site.name }),
    canonicalPath: `/categoria/${slug}`,
    keywords: category?.seo?.keywords,
    jsonLd: exists
      ? {
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: category?.name,
          description: category?.shortDescription,
          url: `${site.url}/categoria/${slug}`,
        }
      : null,
  });

  if (!exists || !category) {
    return (
      <div className="container section">
        <StateMessage
          icon={<Layers size={28} strokeWidth={1.5} />}
          title="La categoría no existe"
          description="Puede que hayamos retirado esta categoría. Consulta el catálogo completo para ver todo lo disponible."
          actionLabel="Ver catálogo"
          actionTo="/productos"
        />
      </div>
    );
  }

  return (
    <>
      <PageHeader
        eyebrow={copy.categoryEyebrow ?? 'Categoría'}
        title={category.name}
        description={category.shortDescription}
        breadcrumb={[
          { label: 'Inicio', to: '/' },
          { label: 'Productos', to: '/productos' },
          { label: category.name },
        ]}
      />

      <section className="section section--tight">
        <div className="container">
          <ProductExplorer
            products={products}
            lockedCategory={category.slug}
            columns={4}
            emptyTitle={fill(copy.categoryEmptyTitle, { name: category.name })}
            emptyDescription={copy.categoryEmptyDescription}
          />
          <p className="category-note">
            {copy.categoryNoteStart ?? '¿No encuentras lo que buscas?'} {
              <Link to="/productos">
                {fill(copy.categoryNoteLink, { count: String(categoryList.length) })}
              </Link>
            }{' '}
            {copy.categoryNoteEnd ?? 'o escríbenos y te ayudamos.'}
          </p>
        </div>
      </section>
    </>
  );
}

export default CategoryPage;
