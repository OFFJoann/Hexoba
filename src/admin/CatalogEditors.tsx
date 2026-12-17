import { useState } from 'react';
import type { Category, Plan, Product, ProductPlan } from '../types';
import { Area, Field, StringList, Toggle } from './fields';

const slugify = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

const newId = (prefix: string) => `${prefix}-${Date.now().toString(36)}`;

interface ProductsProps {
  products: Product[];
  categories: Category[];
  onChange: (products: Product[]) => void;
}

/** CRUD de módulos/soluciones: precios, descripciones, imágenes y publicación. */
export function ProductsEditor({ products, categories, onChange }: ProductsProps) {
  const [open, setOpen] = useState<string | null>(products[0]?.id ?? null);

  const update = (id: string, patch: Partial<Product>) =>
    onChange(products.map((item) => (item.id === id ? { ...item, ...patch } : item)));

  const add = () => {
    const item: Product = {
      id: newId('prod'),
      slug: '',
      name: 'Nueva solución',
      shortDescription: '',
      fullDescription: [''],
      price: 0,
      currency: 'COP',
      billingPeriod: 'por mes',
      category: categories[0]?.slug ?? '',
      images: [],
      tags: [],
      features: [],
      specifications: [],
      published: false,
      featured: false,
      order: products.length + 1,
    };
    onChange([...products, item]);
    setOpen(item.id);
  };

  return (
    <>
      <div className="admin__toolbar">
        <button type="button" className="admin__btn admin__btn--primary" onClick={add}>
          + Nueva solución
        </button>
        <span className="admin__help">{products.length} módulos en total</span>
      </div>

      {products.map((product) => (
        <details className="admin__item" key={product.id} open={open === product.id}>
          <summary
            className="admin__item-head"
            style={{ cursor: 'pointer', listStyle: 'none' }}
            onClick={() => setOpen(open === product.id ? null : product.id)}
          >
            <div>
              <strong>{product.name || 'Sin nombre'}</strong>{' '}
              <span className={`admin__badge ${product.published ? '' : 'admin__badge--muted'}`}>
                {product.published ? 'Publicado' : 'Borrador'}
              </span>
              {product.featured ? <span className="admin__badge">Destacado</span> : null}
              <div className="admin__help">/{product.slug} · {product.category}</div>
            </div>
            <button
              type="button"
              className="admin__btn admin__btn--small admin__btn--danger"
              onClick={(event) => {
                event.preventDefault();
                onChange(products.filter((item) => item.id !== product.id));
              }}
            >
              Eliminar
            </button>
          </summary>

          <div className="admin__grid">
            <Field label="Nombre" value={product.name} onChange={(v) => update(product.id, { name: v })} />
            <Field
              label="Slug (URL)"
              value={product.slug}
              onChange={(v) => update(product.id, { slug: slugify(v) })}
              help="Se genera automáticamente a partir del texto."
            />
            <Field
              label="Categoría"
              value={product.category}
              onChange={(v) => update(product.id, { category: v })}
              help={`Slugs: ${categories.map((c) => c.slug).join(', ')}`}
            />
            <Field
              label="Precio (COP)"
              type="number"
              min={0}
              value={product.price}
              onChange={(v) => update(product.id, { price: Number(v) || 0 })}
            />
            <Field
              label="Precio anterior"
              type="number"
              min={0}
              value={product.originalPrice ?? ''}
              onChange={(v) => update(product.id, { originalPrice: v ? Number(v) : undefined })}
            />
            <Field label="Periodicidad" value={product.billingPeriod ?? ''} onChange={(v) => update(product.id, { billingPeriod: v })} help="por mes, pago único…" />
            <Field
              label="Orden"
              type="number"
              value={product.order}
              onChange={(v) => update(product.id, { order: Number(v) || 0 })}
            />
            <Field
              label="Texto alternativo de imagen"
              value={product.imageAlt ?? ''}
              onChange={(v) => update(product.id, { imageAlt: v })}
            />
            <Field
              label="Video demo (URL)"
              value={product.videoUrl ?? ''}
              onChange={(v) => update(product.id, { videoUrl: v })}
              help="Opcional. Pega un enlace de YouTube/Vimeo o la URL de un archivo .mp4/.webm subido en Imágenes."
              full
            />
            <Field
              label="Demo interactivo (URL)"
              value={product.demoUrl ?? ''}
              onChange={(v) => update(product.id, { demoUrl: v })}
              help="Opcional. URL del sistema en vivo para mostrar en un modal al pulsar “Probar”. No se muestra la URL al usuario."
              full
            />
            <Area
              label="Descripción corta"
              value={product.shortDescription}
              onChange={(v) => update(product.id, { shortDescription: v })}
              full
            />
          </div>

          <StringList
            label="Imágenes del sistema (la primera es la portada)"
            items={product.images}
            onChange={(images) => update(product.id, { images })}
            placeholder="/images/products/ejemplo/pantalla-1.svg"
            help="Sube capturas del sistema en la pestaña Imágenes y pega aquí sus URLs. Puedes agregar varias para mostrar cómo se ve."
          />
          <StringList
            label="Descripción completa (un párrafo por fila)"
            items={product.fullDescription}
            onChange={(fullDescription) => update(product.id, { fullDescription })}
          />
          <StringList
            label="Etiquetas"
            items={product.tags}
            onChange={(tags) => update(product.id, { tags })}
            placeholder="DESTACADO"
          />
          <StringList
            label="Características"
            items={product.features}
            onChange={(features) => update(product.id, { features })}
          />

          <div className="admin__field admin__field--full">
            <label>Especificaciones</label>
            {product.specifications.map((spec, index) => (
              <div className="admin__grid admin__grid--two" key={index}>
                <Field label="Etiqueta" value={spec.label} onChange={(v) => {
                  const next = [...product.specifications];
                  next[index] = { ...spec, label: v };
                  update(product.id, { specifications: next });
                }} />
                <Field label="Valor" value={spec.value} onChange={(v) => {
                  const next = [...product.specifications];
                  next[index] = { ...spec, value: v };
                  update(product.id, { specifications: next });
                }} />
              </div>
            ))}
            <button type="button" className="admin__btn admin__btn--small" onClick={() =>
              update(product.id, { specifications: [...product.specifications, { label: '', value: '' }] })
            }>+ Añadir especificación</button>
          </div>

          <div className="admin__field admin__field--full" style={{ marginTop: '0.5rem' }}>
            <div className="admin__card-head" style={{ marginBottom: '0.75rem' }}>
              <div>
                <label style={{ display: 'block' }}>Paquetes de esta solución</label>
                <span className="admin__help">Se muestran en la ficha del producto al pulsar “Paquetes”.</span>
              </div>
              <button
                type="button"
                className="admin__btn admin__btn--small"
                onClick={() => {
                  const next: ProductPlan = {
                    id: newId('pplan'),
                    name: 'Nuevo paquete',
                    description: '',
                    price: 0,
                    currency: 'COP',
                    period: 'por mes',
                    benefits: [],
                    order: (product.plans?.length ?? 0) + 1,
                    published: true,
                  };
                  update(product.id, { plans: [...(product.plans ?? []), next] });
                }}
              >
                + Añadir paquete
              </button>
            </div>

            {(product.plans ?? []).map((plan, index) => (
              <div className="admin__item" key={plan.id} style={{ marginBottom: '0.75rem' }}>
                <div className="admin__item-head">
                  <div>
                    <strong>{plan.name || 'Paquete'}</strong>{' '}
                    <span className={`admin__badge ${plan.published ? '' : 'admin__badge--muted'}`}>
                      {plan.published ? 'Publicado' : 'Borrador'}
                    </span>
                    {plan.highlight ? <span className="admin__badge">Destacado</span> : null}
                  </div>
                  <button
                    type="button"
                    className="admin__btn admin__btn--small admin__btn--danger"
                    onClick={() => update(product.id, { plans: (product.plans ?? []).filter((p) => p.id !== plan.id) })}
                  >
                    Eliminar
                  </button>
                </div>
                <div className="admin__grid">
                  <Field label="Nombre" value={plan.name} onChange={(v) => {
                    const next = [...(product.plans ?? [])]; next[index] = { ...plan, name: v }; update(product.id, { plans: next });
                  }} />
                  <Field label="Precio" type="number" min={0} value={plan.price} onChange={(v) => {
                    const next = [...(product.plans ?? [])]; next[index] = { ...plan, price: Number(v) || 0 }; update(product.id, { plans: next });
                  }} />
                  <Field label="Precio anterior" type="number" min={0} value={plan.originalPrice ?? ''} onChange={(v) => {
                    const next = [...(product.plans ?? [])]; next[index] = { ...plan, originalPrice: v ? Number(v) : undefined }; update(product.id, { plans: next });
                  }} />
                  <Field label="Periodo" value={plan.period ?? ''} onChange={(v) => {
                    const next = [...(product.plans ?? [])]; next[index] = { ...plan, period: v }; update(product.id, { plans: next });
                  }} placeholder="por mes / pago único" />
                  <Field label="Etiqueta" value={plan.badge ?? ''} onChange={(v) => {
                    const next = [...(product.plans ?? [])]; next[index] = { ...plan, badge: v }; update(product.id, { plans: next });
                  }} placeholder="Recomendado" />
                  <Field label="Orden" type="number" value={plan.order} onChange={(v) => {
                    const next = [...(product.plans ?? [])]; next[index] = { ...plan, order: Number(v) || 0 }; update(product.id, { plans: next });
                  }} />
                  <Area label="Descripción" value={plan.description} onChange={(v) => {
                    const next = [...(product.plans ?? [])]; next[index] = { ...plan, description: v }; update(product.id, { plans: next });
                  }} />
                </div>
                <StringList
                  label="Beneficios incluidos"
                  items={plan.benefits}
                  onChange={(benefits) => {
                    const next = [...(product.plans ?? [])];
                    next[index] = { ...plan, benefits };
                    update(product.id, { plans: next });
                  }}
                />
                <div className="admin__grid admin__grid--two">
                  <Toggle label="Publicado" checked={plan.published} onChange={(v) => {
                    const next = [...(product.plans ?? [])]; next[index] = { ...plan, published: v }; update(product.id, { plans: next });
                  }} />
                  <Toggle label="Destacado" checked={Boolean(plan.highlight)} onChange={(v) => {
                    const next = [...(product.plans ?? [])]; next[index] = { ...plan, highlight: v }; update(product.id, { plans: next });
                  }} />
                </div>
              </div>
            ))}
          </div>

          <JsonBlock
            label="Variantes (JSON opcional)"
            value={product.variants}
            onChange={(variants) => update(product.id, { variants })}
          />
          <JsonBlock
            label="SEO del producto (JSON opcional)"
            value={product.seo}
            onChange={(seo) => update(product.id, { seo })}
          />

          <div className="admin__grid admin__grid--two">
            <Toggle label="Publicado" checked={product.published} onChange={(v) => update(product.id, { published: v })} />
            <Toggle label="Destacado en inicio" checked={product.featured} onChange={(v) => update(product.id, { featured: v })} />
          </div>
        </details>
      ))}
    </>
  );
}

interface CategoriesProps {
  categories: Category[];
  onChange: (categories: Category[]) => void;
}

export function CategoriesEditor({ categories, onChange }: CategoriesProps) {
  const update = (id: string, patch: Partial<Category>) =>
    onChange(categories.map((item) => (item.id === id ? { ...item, ...patch } : item)));

  const add = () => onChange([
    ...categories,
    {
      id: newId('cat'),
      slug: '',
      name: 'Nueva categoría',
      shortDescription: '',
      image: '',
      order: categories.length + 1,
      published: false,
    },
  ]);

  return (
    <>
      <div className="admin__toolbar">
        <button type="button" className="admin__btn admin__btn--primary" onClick={add}>+ Nueva categoría</button>
      </div>
      {categories.map((category) => (
        <div className="admin__item" key={category.id}>
          <div className="admin__grid">
            <Field label="Nombre" value={category.name} onChange={(v) => update(category.id, { name: v })} />
            <Field label="Slug" value={category.slug} onChange={(v) => update(category.id, { slug: slugify(v) })} />
            <Field label="Imagen" value={category.image} onChange={(v) => update(category.id, { image: v })} />
            <Field label="Orden" type="number" value={category.order} onChange={(v) => update(category.id, { order: Number(v) || 0 })} />
            <Area label="Descripción corta" value={category.shortDescription} onChange={(v) => update(category.id, { shortDescription: v })} />
          </div>
          <JsonBlock label="SEO (JSON opcional)" value={category.seo} onChange={(seo) => update(category.id, { seo })} />
          <div className="admin__grid admin__grid--two">
            <Toggle label="Publicada" checked={category.published} onChange={(v) => update(category.id, { published: v })} />
            <button type="button" className="admin__btn admin__btn--small admin__btn--danger" style={{ justifySelf: 'start' }}
              onClick={() => onChange(categories.filter((item) => item.id !== category.id))}>Eliminar</button>
          </div>
        </div>
      ))}
    </>
  );
}

interface PlansProps {
  plans: Plan[];
  onChange: (plans: Plan[]) => void;
}

export function PlansEditor({ plans, onChange }: PlansProps) {
  const update = (id: string, patch: Partial<Plan>) =>
    onChange(plans.map((item) => (item.id === id ? { ...item, ...patch } : item)));

  const add = () => onChange([
    ...plans,
    {
      id: newId('plan'),
      slug: '',
      name: 'Nuevo paquete',
      description: '',
      price: 0,
      currency: 'COP',
      benefits: [],
      order: plans.length + 1,
      published: false,
    },
  ]);

  return (
    <>
      <div className="admin__toolbar">
        <button type="button" className="admin__btn admin__btn--primary" onClick={add}>+ Nuevo paquete</button>
      </div>
      {plans.map((plan) => (
        <div className="admin__item" key={plan.id}>
          <div className="admin__grid">
            <Field label="Nombre" value={plan.name} onChange={(v) => update(plan.id, { name: v })} />
            <Field label="Slug" value={plan.slug} onChange={(v) => update(plan.id, { slug: slugify(v) })} />
            <Field label="Precio" type="number" min={0} value={plan.price} onChange={(v) => update(plan.id, { price: Number(v) || 0 })} />
            <Field label="Precio anterior" type="number" min={0} value={plan.originalPrice ?? ''} onChange={(v) => update(plan.id, { originalPrice: v ? Number(v) : undefined })} />
            <Field label="Periodo" value={plan.period ?? ''} onChange={(v) => update(plan.id, { period: v })} />
            <Field label="Etiqueta" value={plan.badge ?? ''} onChange={(v) => update(plan.id, { badge: v })} />
            <Field label="Orden" type="number" value={plan.order} onChange={(v) => update(plan.id, { order: Number(v) || 0 })} />
            <Area label="Descripción" value={plan.description} onChange={(v) => update(plan.id, { description: v })} />
          </div>
          <StringList label="Beneficios incluidos" items={plan.benefits} onChange={(benefits) => update(plan.id, { benefits })} />
          <div className="admin__grid admin__grid--two">
            <Toggle label="Publicado" checked={plan.published} onChange={(v) => update(plan.id, { published: v })} />
            <Toggle label="Destacado" checked={Boolean(plan.highlight)} onChange={(v) => update(plan.id, { highlight: v })} />
          </div>
          <button type="button" className="admin__btn admin__btn--small admin__btn--danger" style={{ marginTop: '0.75rem' }}
            onClick={() => onChange(plans.filter((item) => item.id !== plan.id))}>Eliminar paquete</button>
        </div>
      ))}
    </>
  );
}

/** Bloque JSON genérico con validación y aplicado al borrador. */
function JsonBlock<T>({ label, value, onChange }: { label: string; value: T | undefined; onChange: (value: T | undefined) => void }) {
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const open = () => { setText(value ? JSON.stringify(value, null, 2) : ''); setError(''); };
  const apply = () => {
    if (!text.trim()) { onChange(undefined); setError(''); return; }
    try { onChange(JSON.parse(text) as T); setError(''); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'JSON no válido'); }
  };
  return (
    <details className="admin__field admin__field--full">
      <summary style={{ cursor: 'pointer', color: '#475569', fontSize: '0.76rem', fontWeight: 700 }}>{label}</summary>
      <div className="admin__toolbar" style={{ marginTop: '0.6rem' }}>
        <button type="button" className="admin__btn admin__btn--small" onClick={open}>Cargar</button>
        <button type="button" className="admin__btn admin__btn--small admin__btn--primary" onClick={apply}>Aplicar</button>
      </div>
      {error ? <div className="admin__alert admin__alert--error">{error}</div> : null}
      <textarea className="admin__code" value={text} onChange={(event) => setText(event.target.value)} spellCheck={false} />
    </details>
  );
}
