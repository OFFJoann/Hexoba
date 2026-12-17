import { ArrowRight } from 'lucide-react';
import { useFeaturedProducts, useSite } from '../hooks/useContentData';
import { useSeo } from '../hooks/useSeo';
import HomeHero from '../components/home/HomeHero';
import CategoryGrid from '../components/home/CategoryGrid';
import BrandStory from '../components/home/BrandStory';
import CtaBanner from '../components/home/CtaBanner';
import SectionHeading from '../components/ui/SectionHeading';
import ProductGrid from '../components/products/ProductGrid';
import { Reveal } from '../components/ui/Reveal';
import Button from '../components/ui/Button';

export function HomePage() {
  const site = useSite();
  const featured = useFeaturedProducts(4);
  const home = site.home ?? {};

  useSeo({
    title: site.seo.title,
    description: site.seo.description,
    image: site.seo.image,
    canonicalPath: '/',
    keywords: site.seo.keywords,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: site.name,
      description: site.description,
      url: site.url,
    },
  });

  return (
    <>
      <HomeHero />
      <CategoryGrid />

      <section className="section" aria-labelledby="destacados-title">
        <div className="container">
          <SectionHeading
            id="destacados-title"
            eyebrow={home.featuredEyebrow ?? 'Selección'}
            title={home.featuredTitle ?? 'Módulos más solicitados'}
            description={
              home.featuredDescription ??
              'Las soluciones con mejor respuesta de nuestros clientes, listas para implementar.'
            }
            action={
              <Button to="/productos" variant="outline" size="sm">
                Ver catálogo completo
                <ArrowRight size={15} aria-hidden="true" />
              </Button>
            }
          />

          <Reveal>
            <ProductGrid products={featured} columns={4} aria-label="Productos destacados" />
          </Reveal>
        </div>
      </section>

      <BrandStory />
      <CtaBanner />
    </>
  );
}

export default HomePage;
