import { usePublishedCategories, usePublishedProducts, useSite } from '../hooks/useContentData';
import { useSeo } from '../hooks/useSeo';
import PageHeader from '../components/layout/PageHeader';
import ProductExplorer from '../components/products/ProductExplorer';

export function CatalogPage() {
  const site = useSite();
  const copy = site.copy ?? {};
  const products = usePublishedProducts();
  const categories = usePublishedCategories();

  const fill = (text = '') =>
    text
      .replace('{count}', String(products.length))
      .replace('{categories}', String(categories.length));

  useSeo({
    title: `${copy.catalogTitle ?? 'Soluciones'} | ${site.name}`,
    description: copy.catalogSeoDescription,
    canonicalPath: '/productos',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: `Catálogo de ${site.name}`,
      description: site.description,
      url: `${site.url}/productos`,
    },
  });

  return (
    <>
      <PageHeader
        eyebrow="Catálogo"
        title={copy.catalogTitle ?? 'Todas las soluciones'}
        description={
          fill(copy.catalogDescription) ||
          `${products.length} módulos publicados en ${categories.length} categorías.`
        }
        breadcrumb={[{ label: 'Inicio', to: '/' }, { label: 'Productos' }]}
      />

      <section className="section section--tight">
        <div className="container">
          <ProductExplorer products={products} columns={4} />
        </div>
      </section>
    </>
  );
}

export default CatalogPage;
