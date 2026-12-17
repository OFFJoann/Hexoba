import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CircleCheck, Mail, MessageCircle, MonitorPlay, PackageX, Phone, PlayCircle, Send, X } from 'lucide-react';
import {
  useCategoryBySlug,
  useProductBySlug,
  useRelatedProducts,
  useSite,
} from '../hooks/useContentData';
import { useSeo } from '../hooks/useSeo';
import { formatPrice, getDiscountPercent, getVideoEmbed } from '../utils/format';
import { useBodyScrollLock, useEscapeKey } from '../hooks/useUi';
import ProductGallery from '../components/products/ProductGallery';
import ProductGrid from '../components/products/ProductGrid';
import PlanCard from '../components/plans/PlanCard';
import StateMessage from '../components/ui/StateMessage';
import Button from '../components/ui/Button';
import Breadcrumb, { type BreadcrumbItem } from '../components/layout/Breadcrumb';
import { Reveal } from '../components/ui/Reveal';
import './ProductDetailPage.css';

/**
 * Página individual de producto (/productos/:slug).
 * El producto se resuelve por slug desde src/data/products.ts:
 * no existe un componente por producto y la URL funciona al recargar.
 */
export function ProductDetailPage() {
  const { slug = '' } = useParams();
  const site = useSite();
  const copy = site.copy ?? {};
  const product = useProductBySlug(slug);
  const category = useCategoryBySlug(product?.category);
  const related = useRelatedProducts(product, 4);

  const [selected, setSelected] = useState<Record<string, string>>({});
  const [demoOpen, setDemoOpen] = useState(false);
  const [plansOpen, setPlansOpen] = useState(false);
  const [contactPlan, setContactPlan] = useState<{ name: string; price: number; currency: 'COP' | 'USD' | 'EUR' | 'MXN'; period?: string } | null>(null);

  const jsonLd = useMemo(() => {
    if (!product) return null;
    const baseUrl = site.url;
    const absoluteImages = product.images.map((image) =>
      image.startsWith('http') ? image : `${baseUrl}${image}`,
    );
    return {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: product.name,
      description: product.shortDescription,
      sku: product.id,
      brand: { '@type': 'Brand', name: site.name },
      image: absoluteImages,
      // Sin valoraciones ni disponibilidad: no hay datos reales de esos campos.
      offers: {
        '@type': 'Offer',
        price: product.price,
        priceCurrency: product.currency,
        url: `${baseUrl}/productos/${product.slug}`,
      },
    };
  }, [product, site]);

  useSeo({
    title:
      product?.seo?.title ??
      (product ? `${product.name} | ${site.name}` : `Producto no encontrado | ${site.name}`),
    description: product?.seo?.description ?? product?.shortDescription,
    image: product?.seo?.image ?? product?.images[0],
    canonicalPath: product ? `/productos/${product.slug}` : '',
    keywords: product?.seo?.keywords,
    jsonLd,
  });

  if (!product) {
    return (
      <div className="container section">
        <StateMessage
          icon={<PackageX size={28} strokeWidth={1.5} />}
          title="Este producto no existe"
          description="Puede que lo hayamos retirado del catálogo o que la dirección sea incorrecta. Explora el catálogo completo para ver las soluciones disponibles."
          actionLabel="Ver catálogo"
          actionTo="/productos"
        />
      </div>
    );
  }

  const discount = getDiscountPercent(product?.price ?? 0, product?.originalPrice);
  const video = getVideoEmbed(product?.videoUrl);
  const demoUrl = (product?.demoUrl || '').trim();
  const canShowDemo = /^https?:\/\//i.test(demoUrl);
  const whatsappMessage = encodeURIComponent(
    `Hola ${site.name}, me interesa "${product?.name ?? ''}" (${site.url}/productos/${product?.slug ?? ''}). ¿Me pueden dar información?`,
  );

  useBodyScrollLock(demoOpen || plansOpen || Boolean(contactPlan));
  useEscapeKey(demoOpen, () => setDemoOpen(false));
  useEscapeKey(Boolean(contactPlan), () => setContactPlan(null));
  useEscapeKey(plansOpen && !contactPlan, () => setPlansOpen(false));

  const breadcrumb: BreadcrumbItem[] = [
    { label: 'Inicio', to: '/' },
    { label: 'Productos', to: '/productos' },
    ...(category ? [{ label: category.name, to: `/categoria/${category.slug}` }] : []),
    { label: product.name },
  ];

  return (
    <>
      <section className="section section--tight product-detail">
        <div className="container">
          <Breadcrumb items={breadcrumb} />

          <div className="product-detail__grid">
            <ProductGallery images={product.images} name={product.name} alt={product.imageAlt} />

            <div className="product-detail__info">
              <div className="product-detail__meta">
                {product.tags.map((tag) => (
                  <span key={tag} className="product-detail__tag">
                    {tag}
                  </span>
                ))}
                {product.subcategory ? (
                  <span className="product-detail__subcategory">{product.subcategory}</span>
                ) : null}
              </div>

              <h1 className="product-detail__name">{product.name}</h1>

              <div className="product-detail__pricing">
                <span className="product-detail__price">
                  {formatPrice(product.price, product.currency)}
                </span>
                {product.billingPeriod ? (
                  <span className="product-detail__period">/ {product.billingPeriod}</span>
                ) : null}
                {product.originalPrice && product.originalPrice > product.price ? (
                  <>
                    <s className="product-detail__old-price">
                      {formatPrice(product.originalPrice, product.currency)}
                    </s>
                    <span className="product-detail__discount">-{discount}%</span>
                  </>
                ) : null}
              </div>

              <p className="product-detail__lead">{product.shortDescription}</p>

              {product.variants && product.variants.length > 0 ? (
                <div className="product-detail__variants">
                  {product.variants.map((variant) => (
                    <fieldset key={variant.type} className="variant-group">
                      <legend className="variant-group__legend">{variant.type}</legend>
                      <div className="variant-group__options">
                        {variant.options.map((option) => {
                          const active = selected[variant.type] === option.id;
                          return (
                            <button
                              key={option.id}
                              type="button"
                              className={`variant-option ${active ? 'is-active' : ''}`}
                              aria-pressed={active}
                              disabled={!option.available}
                              onClick={() =>
                                setSelected((current) => ({ ...current, [variant.type]: option.id }))
                              }
                            >
                              {option.label}
                              {!option.available ? (
                                <span className="visually-hidden"> (agotado)</span>
                              ) : null}
                            </button>
                          );
                        })}
                      </div>
                    </fieldset>
                  ))}
                </div>
              ) : null}

              <div className="product-detail__actions">
                {canShowDemo ? (
                  <Button variant="primary" size="lg" onClick={() => setDemoOpen(true)}>
                    <MonitorPlay size={17} aria-hidden="true" />
                    Probar
                  </Button>
                ) : null}
                <Button variant={canShowDemo ? 'outline' : 'primary'} size="lg" onClick={() => setPlansOpen(true)}>
                  Ver paquetes
                </Button>
                <Button
                  href={`https://wa.me/${site.contact.whatsapp}?text=${whatsappMessage}`}
                  variant="outline"
                  size="lg"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MessageCircle size={17} aria-hidden="true" />
                  {copy.productDetailContact ?? 'Consultar por WhatsApp'}
                </Button>
                <Button to="/contacto" variant="outline" size="lg">
                  {copy.productDetailSupport ?? 'Escribir a soporte'}
                </Button>
              </div>

              <ul className="product-detail__features">
                {product.features.map((feature) => (
                  <li key={feature}>
                    <CircleCheck size={16} aria-hidden="true" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              <div className="product-detail__description">
                <h2>{copy.productDetailDescription ?? 'Descripción'}</h2>
                {product.fullDescription.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>

              {video ? (
                <div className="product-detail__video">
                  <p className="product-detail__video-eyebrow">
                    <PlayCircle size={15} aria-hidden="true" />
                    Demo del producto
                  </p>
                  <h2>Cómo se usa</h2>
                  {video.kind === 'file' ? (
                    <div className="product-detail__video-frame">
                      <video controls preload="metadata" src={video.src}>
                        Tu navegador no soporta video embebido.
                      </video>
                    </div>
                  ) : video.kind === 'link' ? (
                    <a className="product-detail__video-link" href={video.href} target="_blank" rel="noopener noreferrer">
                      Ver video demo
                    </a>
                  ) : (
                    <div className="product-detail__video-frame">
                      <iframe
                        src={video.embedUrl}
                        title={`Demo de ${product.name}`}
                        loading="lazy"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        allowFullScreen
                      />
                    </div>
                  )}
                </div>
              ) : null}

              <div className="product-detail__specs">
                <h2>{copy.productDetailSpecs ?? 'Especificaciones'}</h2>
                <dl>
                  {product.specifications.map((spec) => (
                    <div key={spec.label} className="product-detail__spec-row">
                      <dt>{spec.label}</dt>
                      <dd>{spec.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section section--alt" aria-labelledby="relacionados-title">
        <div className="container">
          <Reveal>
            <div className="product-detail__related-header">
              <div>
                <span className="eyebrow">{copy.productDetailLead ?? 'También te puede gustar'}</span>
                <h2 id="relacionados-title" className="product-detail__related-title">
                  {copy.productDetailRelated ?? 'Productos relacionados'}
                </h2>
              </div>
              <Link to="/productos" className="product-detail__back">
                <ArrowLeft size={15} aria-hidden="true" /> {copy.productDetailBack ?? 'Volver al catálogo'}
              </Link>
            </div>
            <ProductGrid products={related} columns={4} aria-label="Productos relacionados" />
          </Reveal>
        </div>
      </section>

      {demoOpen && canShowDemo ? (
        <div
          className="demo-modal"
          role="dialog"
          aria-modal="true"
          aria-label={`Demo de ${product.name}`}
          onClick={(event) => {
            if (event.target === event.currentTarget) setDemoOpen(false);
          }}
        >
          <div className="demo-modal__panel">
            <div className="demo-modal__bar">
              <div className="demo-modal__title">
                <MonitorPlay size={16} aria-hidden="true" />
                <span>Demo en vivo · {product.name}</span>
              </div>
              <button type="button" className="demo-modal__close" onClick={() => setDemoOpen(false)} aria-label="Cerrar demo">
                <X size={18} />
              </button>
            </div>
            <div className="demo-modal__frame-wrap">
              <iframe
                className="demo-modal__frame"
                src={demoUrl}
                title={`Demo de ${product.name}`}
                loading="lazy"
                allow="clipboard-read; clipboard-write; fullscreen"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>
        </div>
      ) : null}

      {plansOpen ? (
        <div
          className="plans-modal"
          role="dialog"
          aria-modal="true"
          aria-label={`Paquetes de ${product.name}`}
          onClick={(event) => {
            if (event.target === event.currentTarget) setPlansOpen(false);
          }}
        >
          <div className="plans-modal__panel">
            <div className="plans-modal__bar">
              <div>
                <p className="eyebrow" style={{ marginBottom: '0.25rem' }}>Paquetes</p>
                <h2 className="plans-modal__title">{product.name}</h2>
                <p className="plans-modal__subtitle">Elige el paquete que mejor se ajusta a esta solución.</p>
              </div>
              <button type="button" className="demo-modal__close" onClick={() => setPlansOpen(false)} aria-label="Cerrar paquetes">
                <X size={18} />
              </button>
            </div>
            <div className="plans-modal__body">
              {(product.plans ?? []).filter((p) => p.published).length > 0 ? (
                <div className="plans-modal__grid">
                  {(product.plans ?? [])
                    .filter((p) => p.published)
                    .sort((a, b) => a.order - b.order)
                    .map((plan) => (
                      <PlanCard
                        key={plan.id}
                        plan={plan}
                        ctaLabel="Contactar"
                        onCta={() => setContactPlan({ name: plan.name, price: plan.price, currency: plan.currency, period: plan.period })}
                      />
                    ))}
                </div>
              ) : (
                <p className="plans-empty">Este producto aún no tiene paquetes publicados. Contáctanos para recibir una propuesta.</p>
              )}
            </div>
          </div>
        </div>
      ) : null}

      {contactPlan ? (
        <div
          className="contact-modal"
          role="dialog"
          aria-modal="true"
          aria-label="Contactar"
          onClick={(event) => {
            if (event.target === event.currentTarget) setContactPlan(null);
          }}
        >
          <div className="contact-modal__panel">
            <div className="plans-modal__bar">
              <div>
                <p className="eyebrow" style={{ marginBottom: '0.25rem' }}>Contacto</p>
                <h2 className="plans-modal__title">Solicitar paquete</h2>
                <p className="plans-modal__subtitle">
                  {product.name} · {contactPlan.name} ({formatPrice(contactPlan.price, contactPlan.currency)}{contactPlan.period ? ` ${contactPlan.period}` : ''})
                </p>
              </div>
              <button type="button" className="demo-modal__close" onClick={() => setContactPlan(null)} aria-label="Cerrar contacto">
                <X size={18} />
              </button>
            </div>
            <div className="contact-modal__body">
              <a className="contact-modal__item" href={`https://wa.me/${site.contact.whatsapp}?text=${encodeURIComponent(`Hola ${site.name}, me interesa el paquete "${contactPlan.name}" de ${product.name} (${formatPrice(contactPlan.price, contactPlan.currency)}).`)}`} target="_blank" rel="noopener noreferrer">
                <span className="contact-modal__icon"><MessageCircle size={18} /></span>
                <span><strong>WhatsApp</strong><small>Respuesta rápida</small></span>
              </a>
              <a className="contact-modal__item" href={`mailto:${site.contact.email}?subject=${encodeURIComponent(`Paquete ${contactPlan.name} - ${product.name}`)}&body=${encodeURIComponent(`Hola, me interesa el paquete "${contactPlan.name}" de ${product.name}.`)}`}>
                <span className="contact-modal__icon"><Mail size={18} /></span>
                <span><strong>Correo</strong><small>{site.contact.email}</small></span>
              </a>
              <a className="contact-modal__item" href={`tel:${site.contact.phone.replace(/\s/g, '')}`}>
                <span className="contact-modal__icon"><Phone size={18} /></span>
                <span><strong>Teléfono</strong><small>{site.contact.phone}</small></span>
              </a>
              <Link className="contact-modal__item" to={`/contacto?plan=${encodeURIComponent(contactPlan.name)}&producto=${encodeURIComponent(product.slug)}`} onClick={() => { setContactPlan(null); setPlansOpen(false); }}>
                <span className="contact-modal__icon"><Send size={18} /></span>
                <span><strong>Formulario de contacto</strong><small>Enviar consulta detallada</small></span>
              </Link>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

export default ProductDetailPage;
