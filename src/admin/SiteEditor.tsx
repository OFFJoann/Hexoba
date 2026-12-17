import { useRef, useState, type ChangeEvent } from 'react';
import type { SiteConfig } from '../types';
import { Area, Field, Panel, StringList } from './fields';

interface Props {
  site: SiteConfig;
  onChange: (site: SiteConfig) => void;
}

type LinkItem = { label: string; to: string };

/** Editor de todos los textos y ajustes globales del sitio. */
export function SiteEditor({ site, onChange }: Props) {
  const [jsonDraft, setJsonDraft] = useState('');
  const [jsonError, setJsonError] = useState('');
  const [logoBusy, setLogoBusy] = useState(false);
  const [logoError, setLogoError] = useState('');
  const logoInputRef = useRef<HTMLInputElement>(null);

  const patch = (partial: Partial<SiteConfig>) => onChange({ ...site, ...partial });
  const patchNested = <K extends keyof SiteConfig>(key: K, partial: Partial<SiteConfig[K]>) =>
    patch({ [key]: { ...(site[key] as object), ...partial } } as Partial<SiteConfig>);

  const uploadLogo = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setLogoBusy(true);
    setLogoError('');
    try {
      const dataBase64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error('No se pudo leer el archivo'));
        reader.readAsDataURL(file);
      });
      const response = await fetch('/api/media', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fileName: file.name, dataBase64 }),
      });
      const data = (await response.json()) as { url?: string; error?: string };
      if (!response.ok || !data.url) throw new Error(data.error || 'No se pudo subir el logo');
      patch({ logoUrl: data.url });
    } catch (cause) {
      setLogoError(cause instanceof Error ? cause.message : 'Error al subir el logo');
    } finally {
      setLogoBusy(false);
      if (logoInputRef.current) logoInputRef.current.value = '';
    }
  };

  const linkList = (
    label: string,
    items: LinkItem[],
    update: (items: LinkItem[]) => void,
    help?: string,
  ) => (
    <div className="admin__field admin__field--full">
      <label>{label}</label>
      {items.map((item, index) => (
        <div className="admin__grid admin__grid--two" key={index}>
          <Field
            label={`Etiqueta ${index + 1}`}
            value={item.label}
            onChange={(value) => {
              const next = [...items];
              next[index] = { ...item, label: value };
              update(next);
            }}
          />
          <Field
            label={`Ruta o URL ${index + 1}`}
            value={item.to}
            onChange={(value) => {
              const next = [...items];
              next[index] = { ...item, to: value };
              update(next);
            }}
          />
          <button
            type="button"
            className="admin__btn admin__btn--small admin__btn--danger"
            style={{ justifySelf: 'start' }}
            onClick={() => update(items.filter((_, i) => i !== index))}
          >
            Eliminar enlace
          </button>
        </div>
      ))}
      <button
        type="button"
        className="admin__btn admin__btn--small"
        onClick={() => update([...items, { label: '', to: '/' }])}
      >
        + Añadir enlace
      </button>
      {help ? <span className="admin__help">{help}</span> : null}
    </div>
  );

  const openJson = () => {
    setJsonDraft(JSON.stringify(site, null, 2));
    setJsonError('');
  };

  const applyJson = () => {
    try {
      const parsed = JSON.parse(jsonDraft) as SiteConfig;
      if (!parsed || typeof parsed !== 'object' || !parsed.name || !parsed.hero) {
        throw new Error('El JSON debe contener al menos name y hero.');
      }
      onChange(parsed);
      setJsonError('');
    } catch (cause) {
      setJsonError(cause instanceof Error ? cause.message : 'JSON no válido');
    }
  };

  const hero = site.hero;
  const home = site.home ?? {};
  const brand = site.brand;
  const cta = site.cta;
  const copy = site.copy ?? {};

  return (
    <>
      <Panel title="Identidad y navegación" subtitle="Nombre, logo, descripción y menú principal.">
        <div className="admin__grid">
          <Field label="Nombre de la marca" value={site.name} onChange={(v) => patch({ name: v })} />
          <Field label="Eslogan" value={site.tagline} onChange={(v) => patch({ tagline: v })} />
          <div className="admin__field admin__field--full">
            <label>Logo de la marca</label>
            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
              <div style={{ minWidth: '180px', minHeight: '72px', padding: '0.85rem 1rem', border: '1px solid var(--color-line)', borderRadius: 'var(--radius-md)', background: 'var(--color-bg-alt)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                {site.logoUrl ? (
                  <img src={site.logoUrl} alt="Logo actual" style={{ display: 'block', maxHeight: '56px', maxWidth: '240px', objectFit: 'contain' }} />
                ) : (
                  <span className="admin__help">Usando isotipo por defecto</span>
                )}
              </div>
              <label className={`admin__btn admin__btn--small ${logoBusy ? '' : ''}`} style={{ cursor: logoBusy ? 'wait' : 'pointer', margin: 0 }}>
                {logoBusy ? 'Subiendo…' : 'Subir logo'}
                <input
                  ref={logoInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/svg+xml,image/gif,image/avif"
                  onChange={uploadLogo}
                  disabled={logoBusy}
                  style={{ display: 'none' }}
                />
              </label>
              {site.logoUrl ? (
                <button type="button" className="admin__btn admin__btn--small admin__btn--danger" onClick={() => patch({ logoUrl: '' })}>
                  Quitar logo
                </button>
              ) : null}
            </div>
            {logoError ? <div className="admin__alert admin__alert--error" style={{ marginBottom: '0.75rem' }}>{logoError}</div> : null}
            <Field
              label="URL del logo (opcional/manual)"
              value={site.logoUrl ?? ''}
              onChange={(v) => patch({ logoUrl: v })}
              help="Puedes subir el archivo con el botón o pegar una URL. Déjalo vacío para usar el isotipo por defecto."
              full
            />
          </div>
          <Field
            label="URL pública"
            value={site.url}
            onChange={(v) => patch({ url: v })}
            help="Se usa en canonical, Open Graph y JSON-LD. Sin barra final."
          />
          <Field label="Idioma (locale)" value={site.locale} onChange={(v) => patch({ locale: v })} />
          <Area
            label="Descripción corta de la empresa"
            value={site.description}
            onChange={(v) => patch({ description: v })}
            full
          />
          <Field
            label="Texto del botón superior"
            value={site.headerCta.label}
            onChange={(v) => patchNested('headerCta', { label: v })}
          />
          <Field
            label="Destino del botón superior"
            value={site.headerCta.to}
            onChange={(v) => patchNested('headerCta', { to: v })}
          />
        </div>
        {linkList('Enlaces del menú', site.nav, (items) => patch({ nav: items }))}
      </Panel>

      <Panel title="Portada (hero)" subtitle="Titular, descripción, botones, badge y cifras.">
        <div className="admin__grid">
          <Field label="Etiqueta superior" value={hero.eyebrow} onChange={(v) => patchNested('hero', { eyebrow: v })} />
          <Field label="Título" value={hero.title} onChange={(v) => patchNested('hero', { title: v })} />
          <Field label="Título destacado" value={hero.highlight} onChange={(v) => patchNested('hero', { highlight: v })} />
          <Field label="Imagen" value={hero.image} onChange={(v) => patchNested('hero', { image: v })} help="Ruta en /public o URL completa." />
          <Field label="Badge" value={hero.badge ?? ''} onChange={(v) => patchNested('hero', { badge: v })} />
          <Area label="Descripción" value={hero.description} onChange={(v) => patchNested('hero', { description: v })} />
          <Field label="Botón principal" value={hero.primaryCta.label} onChange={(v) => patchNested('hero', { primaryCta: { ...hero.primaryCta, label: v } })} />
          <Field label="Destino botón principal" value={hero.primaryCta.to} onChange={(v) => patchNested('hero', { primaryCta: { ...hero.primaryCta, to: v } })} />
          <Field label="Botón secundario" value={hero.secondaryCta.label} onChange={(v) => patchNested('hero', { secondaryCta: { ...hero.secondaryCta, label: v } })} />
          <Field label="Destino botón secundario" value={hero.secondaryCta.to} onChange={(v) => patchNested('hero', { secondaryCta: { ...hero.secondaryCta, to: v } })} />
        </div>
        <div className="admin__field admin__field--full">
          <label>Cifras de la portada</label>
          {(hero.stats ?? []).map((stat, index) => (
            <div className="admin__grid admin__grid--two" key={index}>
              <Field label="Etiqueta" value={stat.label} onChange={(v) => {
                const next = [...(hero.stats ?? [])];
                next[index] = { ...stat, label: v };
                patchNested('hero', { stats: next });
              }} />
              <Field label="Valor" value={stat.value} onChange={(v) => {
                const next = [...(hero.stats ?? [])];
                next[index] = { ...stat, value: v };
                patchNested('hero', { stats: next });
              }} />
            </div>
          ))}
          <button type="button" className="admin__btn admin__btn--small" onClick={() =>
            patchNested('hero', { stats: [...(hero.stats ?? []), { label: '', value: '' }] })
          }>+ Añadir cifra</button>
        </div>
      </Panel>

      <Panel title="Sección de inicio" subtitle="Títulos de destacados y categorías.">
        <div className="admin__grid">
          <Field label="Etiqueta destacados" value={home.featuredEyebrow ?? ''} onChange={(v) => patch({ home: { ...home, featuredEyebrow: v } })} />
          <Field label="Título destacados" value={home.featuredTitle ?? ''} onChange={(v) => patch({ home: { ...home, featuredTitle: v } })} />
          <Area label="Descripción destacados" value={home.featuredDescription ?? ''} onChange={(v) => patch({ home: { ...home, featuredDescription: v } })} />
          <Field label="Etiqueta categorías" value={home.categoriesEyebrow ?? ''} onChange={(v) => patch({ home: { ...home, categoriesEyebrow: v } })} />
          <Field label="Título categorías" value={home.categoriesTitle ?? ''} onChange={(v) => patch({ home: { ...home, categoriesTitle: v } })} />
          <Area label="Descripción categorías" value={home.categoriesDescription ?? ''} onChange={(v) => patch({ home: { ...home, categoriesDescription: v } })} />
        </div>
      </Panel>

      <Panel title="Sobre la empresa" subtitle="Historia, imagen y diferenciadores.">
        <div className="admin__grid">
          <Field label="Etiqueta" value={brand.eyebrow} onChange={(v) => patchNested('brand', { eyebrow: v })} />
          <Field label="Título" value={brand.title} onChange={(v) => patchNested('brand', { title: v })} />
          <Field label="Imagen" value={brand.image} onChange={(v) => patchNested('brand', { image: v })} />
        </div>
        <StringList
          label="Párrafos"
          items={brand.paragraphs}
          onChange={(paragraphs) => patchNested('brand', { paragraphs })}
        />
        <div className="admin__field admin__field--full">
          <label>Diferenciadores</label>
          {brand.benefits.map((benefit, index) => (
            <div className="admin__grid admin__grid--two" key={index}>
              <Field label="Título" value={benefit.title} onChange={(v) => {
                const next = [...brand.benefits];
                next[index] = { ...benefit, title: v };
                patchNested('brand', { benefits: next });
              }} />
              <Field label="Icono" value={benefit.icon} onChange={(v) => {
                const next = [...brand.benefits];
                next[index] = { ...benefit, icon: v };
                patchNested('brand', { benefits: next });
              }} help="zap, shield-check, plug, clock…" />
              <Area label="Descripción" value={benefit.description} onChange={(v) => {
                const next = [...brand.benefits];
                next[index] = { ...benefit, description: v };
                patchNested('brand', { benefits: next });
              }} />
            </div>
          ))}
          <button type="button" className="admin__btn admin__btn--small" onClick={() =>
            patchNested('brand', { benefits: [...brand.benefits, { title: '', description: '', icon: 'zap' }] })
          }>+ Añadir diferenciador</button>
        </div>
      </Panel>

      <Panel title="Llamada a la acción final" subtitle="Bloque antes del pie de página.">
        <div className="admin__grid">
          <Field label="Título" value={cta.title} onChange={(v) => patchNested('cta', { title: v })} />
          <Area label="Descripción" value={cta.description} onChange={(v) => patchNested('cta', { description: v })} />
          <Field label="Botón principal" value={cta.primaryCta.label} onChange={(v) => patchNested('cta', { primaryCta: { ...cta.primaryCta, label: v } })} />
          <Field label="Destino" value={cta.primaryCta.to} onChange={(v) => patchNested('cta', { primaryCta: { ...cta.primaryCta, to: v } })} />
          <Field label="Botón secundario" value={cta.secondaryCta.label} onChange={(v) => patchNested('cta', { secondaryCta: { ...cta.secondaryCta, label: v } })} />
          <Field label="Destino" value={cta.secondaryCta.to} onChange={(v) => patchNested('cta', { secondaryCta: { ...cta.secondaryCta, to: v } })} />
        </div>
      </Panel>

      <Panel title="Contacto, redes y pie de página">
        <div className="admin__grid">
          <Field label="Correo" value={site.contact.email} onChange={(v) => patchNested('contact', { email: v })} />
          <Field label="Teléfono" value={site.contact.phone} onChange={(v) => patchNested('contact', { phone: v })} />
          <Field label="WhatsApp (solo números)" value={site.contact.whatsapp} onChange={(v) => patchNested('contact', { whatsapp: v })} />
          <Field label="Dirección" value={site.contact.address} onChange={(v) => patchNested('contact', { address: v })} />
          <Field label="Horario" value={site.contact.hours} onChange={(v) => patchNested('contact', { hours: v })} />
          <Area label="Nota del pie" value={site.footerNote} onChange={(v) => patch({ footerNote: v })} />
        </div>
        <div className="admin__field admin__field--full">
          <label>Redes sociales</label>
          {site.social.map((item, index) => (
            <div className="admin__grid admin__grid--two" key={index}>
              <Field label="Nombre" value={item.label} onChange={(v) => {
                const next = [...site.social]; next[index] = { ...item, label: v }; patch({ social: next });
              }} />
              <Field label="URL" value={item.url} onChange={(v) => {
                const next = [...site.social]; next[index] = { ...item, url: v }; patch({ social: next });
              }} />
              <Field label="Icono" value={item.icon} onChange={(v) => {
                const next = [...site.social]; next[index] = { ...item, icon: v }; patch({ social: next });
              }} />
            </div>
          ))}
          <button type="button" className="admin__btn admin__btn--small" onClick={() =>
            patch({ social: [...site.social, { label: '', url: '', icon: 'link' }] })
          }>+ Añadir red</button>
        </div>
        {linkList('Enlaces legales', site.legal, (items) => patch({ legal: items }))}
      </Panel>

      <Panel title="SEO del sitio" subtitle="Título, descripción, imagen y palabras clave.">
        <div className="admin__grid">
          <Field label="Título SEO" value={site.seo.title ?? ''} onChange={(v) => patch({ seo: { ...site.seo, title: v } })} full />
          <Area label="Descripción SEO" value={site.seo.description ?? ''} onChange={(v) => patch({ seo: { ...site.seo, description: v } })} />
          <Field label="Imagen Open Graph" value={site.seo.image ?? ''} onChange={(v) => patch({ seo: { ...site.seo, image: v } })} />
        </div>
        <StringList
          label="Palabras clave"
          items={site.seo.keywords ?? []}
          onChange={(keywords) => patch({ seo: { ...site.seo, keywords } })}
        />
      </Panel>

      <Panel title="Textos sueltos" subtitle="Frases de catálogo, paquetes, contacto y detalle de producto.">
        <div className="admin__grid">
          {Object.keys(copy).map((key) => (
            <Area
              key={key}
              label={key}
              value={copy[key]}
              onChange={(v) => patch({ copy: { ...copy, [key]: v } })}
            />
          ))}
        </div>
      </Panel>

      <Panel title="Edición avanzada (JSON)" subtitle="Para ajustes que no están en los formularios." defaultOpen={false}>
        <div className="admin__toolbar">
          <button type="button" className="admin__btn admin__btn--small" onClick={openJson}>Cargar JSON actual</button>
          <button type="button" className="admin__btn admin__btn--small admin__btn--primary" onClick={applyJson} disabled={!jsonDraft}>Aplicar JSON</button>
        </div>
        {jsonError ? <div className="admin__alert admin__alert--error">{jsonError}</div> : null}
        <textarea
          className="admin__code"
          value={jsonDraft}
          onChange={(event) => setJsonDraft(event.target.value)}
          spellCheck={false}
        />
        <span className="admin__help">Los cambios de JSON se aplican al borrador; recuerda guardar.</span>
      </Panel>
    </>
  );
}

export default SiteEditor;
