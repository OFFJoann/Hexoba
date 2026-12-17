import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { ExternalLink, LogOut, Moon, Save, Sun, Undo2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useContent, type SiteContent } from '../context/ContentContext';
import { useTheme } from '../hooks/useTheme';
import { CategoriesEditor, ProductsEditor } from './CatalogEditors';
import { MediaEditor } from './MediaEditor';
import { SecurityEditor } from './SecurityEditor';
import { SiteEditor } from './SiteEditor';
import './Admin.css';

type Tab = 'resumen' | 'textos' | 'productos' | 'categorias' | 'imagenes' | 'seguridad';

const TABS: { id: Tab; label: string }[] = [
  { id: 'resumen', label: 'Resumen' },
  { id: 'textos', label: 'Textos del sitio' },
  { id: 'productos', label: 'Soluciones' },
  { id: 'categorias', label: 'Categorías' },
  { id: 'imagenes', label: 'Imágenes' },
  { id: 'seguridad', label: 'Seguridad' },
];

const TITLES: Record<Tab, { title: string; description: string }> = {
  resumen: { title: 'Resumen', description: 'Estado general del contenido y accesos rápidos.' },
  textos: { title: 'Textos del sitio', description: 'Todo lo que se lee en la web pública: portada, marca, contacto y SEO.' },
  productos: { title: 'Soluciones', description: 'Módulos de software: precios, descripciones, imágenes y publicación.' },
  categorias: { title: 'Categorías', description: 'Agrupaciones del catálogo y sus textos.' },
  imagenes: { title: 'Imágenes', description: 'Biblioteca de archivos subidos al sitio.' },
  seguridad: { title: 'Seguridad', description: 'Credenciales de acceso al panel.' },
};

/** Panel de administración protegido por sesión. */
export function AdminApp() {
  const auth = useAuth();
  const { content, save, saving, error, live } = useContent();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>('resumen');
  const [draft, setDraft] = useState<SiteContent>(content);
  const [dirty, setDirty] = useState(false);
  const [saved, setSaved] = useState(false);
  const themeLabel = theme === 'dark' ? 'Activar modo claro' : 'Activar modo oscuro';

  // Sincroniza el borrador con el contenido guardado mientras no haya cambios pendientes.
  useEffect(() => {
    if (!dirty) setDraft(content);
  }, [content, dirty]);

  if (auth.status === 'loading') {
    return <div className="admin__loader">Verificando sesión…</div>;
  }
  if (auth.status === 'guest') {
    return <Navigate to="/admin/login" replace />;
  }

  const updateDraft = (next: SiteContent) => {
    setDraft(next);
    setDirty(true);
    setSaved(false);
  };

  const persist = async () => {
    setSaved(false);
    const result = await save(draft);
    if (result.ok) {
      setDirty(false);
      setSaved(true);
    }
  };

  const discard = () => {
    setDraft(content);
    setDirty(false);
    setSaved(false);
  };

  const logout = async () => {
    await auth.logout();
    navigate('/admin/login', { replace: true });
  };

  const publishedProducts = draft.products.filter((product) => product.published).length;
  const publishedCategories = draft.categories.filter((category) => category.published).length;

  return (
    <div className="admin">
      <div className="admin__topbar">
        <a className="admin__brand" href="/" aria-label="Ir al sitio">
          <span className="admin__brand-mark" aria-hidden="true" />
          <span className="admin__brand-name">Hexoba</span>
          <span className="admin__brand-sep" aria-hidden="true">/</span>
          <span className="admin__brand-sub">Panel de administración</span>
        </a>
        <div className="admin__topbar-meta">
          <span className="admin__user">{auth.username}</span>
          <button type="button" className="admin__icon-btn" onClick={toggleTheme} aria-label={themeLabel} aria-pressed={theme === 'dark'} title={themeLabel}>
            {theme === 'dark' ? <Sun size={16} aria-hidden="true" /> : <Moon size={16} aria-hidden="true" />}
          </button>
          <a className="admin__topbar-link" href="/" target="_blank" rel="noopener noreferrer">
            Ver sitio <ExternalLink size={13} aria-hidden="true" />
          </a>
          <button type="button" className="admin__ghost-btn" onClick={logout}>
            <LogOut size={14} aria-hidden="true" /> Salir
          </button>
        </div>
      </div>

      <div className="admin__layout">
        <aside className="admin__sidebar" aria-label="Secciones del panel">
          <p className="admin__sidebar-label">Contenido</p>
          {TABS.map((item) => (
            <button
              type="button"
              key={item.id}
              className={`admin__nav-btn ${tab === item.id ? 'is-active' : ''}`}
              onClick={() => setTab(item.id)}
              aria-current={tab === item.id ? 'page' : undefined}
            >
              {item.label}
            </button>
          ))}
        </aside>

        <main className="admin__main">
          <div className="admin__header">
            <p className="admin__eyebrow">Administración</p>
            <h1>{TITLES[tab].title}</h1>
            <p>{TITLES[tab].description}</p>
          </div>

          {(error || !live) && tab !== 'seguridad' ? (
            <div className="admin__alert admin__alert--warn">
              {error || 'El servidor del panel no responde: se muestran los valores iniciales. Inicia el servidor con npm run server para editar y guardar.'}
            </div>
          ) : null}
          {auth.defaultPassword && tab === 'resumen' ? (
            <div className="admin__alert admin__alert--warn">
              Usas la contraseña por defecto. Cámbiala en la pestaña Seguridad.
            </div>
          ) : null}
          {saved ? <div className="admin__alert admin__alert--ok">Cambios guardados correctamente.</div> : null}

          {tab !== 'imagenes' && tab !== 'seguridad' ? (
            <div className="admin__toolbar">
              <button type="button" className="admin__btn admin__btn--primary" onClick={persist} disabled={saving || !dirty}>
                <Save size={15} /> {saving ? 'Guardando…' : 'Guardar cambios'}
              </button>
              <button type="button" className="admin__btn" onClick={discard} disabled={!dirty || saving}>
                <Undo2 size={15} /> Descartar
              </button>
              {dirty ? <span className="admin__help">Tienes cambios sin guardar.</span> : null}
              {content.updatedAt ? (
                <span className="admin__help">
                  Última guardada: {new Date(content.updatedAt).toLocaleString('es-CO')} · rev. {content.revision ?? 0}
                </span>
              ) : null}
            </div>
          ) : null}

          {tab === 'resumen' ? (
            <>
              <div className="admin__stats">
                <div className="admin__stat"><span>Soluciones publicadas</span><strong>{publishedProducts}/{draft.products.length}</strong></div>
                <div className="admin__stat"><span>Categorías publicadas</span><strong>{publishedCategories}/{draft.categories.length}</strong></div>
                <div className="admin__stat"><span>Marca</span><strong style={{ fontSize: '1.1rem' }}>{draft.site.name}</strong></div>
              </div>
              <div className="admin__card" style={{ marginTop: '1.25rem' }}>
                <h2>Cómo funciona el panel</h2>
                <ul className="admin__help" style={{ lineHeight: 1.9, margin: 0 }}>
                  <li>Edita los textos en <b>Textos del sitio</b> y los módulos en <b>Soluciones</b> y <b>Categorías</b>.</li>
                  <li>Los paquetes de cada solución se editan dentro de <b>Soluciones</b> (botón/ sección “Paquetes de esta solución”).</li>
                  <li>Los cambios no se publican hasta que haces clic en <b>Guardar cambios</b>.</li>
                  <li>Las imágenes se suben en <b>Imágenes</b>; copia su URL y pégala en el campo correspondiente.</li>
                  <li>Desmarca <b>Publicado</b> para ocultar un módulo o categoría sin borrarlo.</li>
                  <li>Todo se guarda en <code>data/content.json</code> en el servidor.</li>
                </ul>
              </div>
            </>
          ) : null}

          {tab === 'textos' ? (
            <SiteEditor site={draft.site} onChange={(site) => updateDraft({ ...draft, site })} />
          ) : null}
          {tab === 'productos' ? (
            <ProductsEditor
              products={draft.products}
              categories={draft.categories}
              onChange={(products) => updateDraft({ ...draft, products })}
            />
          ) : null}
          {tab === 'categorias' ? (
            <CategoriesEditor
              categories={draft.categories}
              onChange={(categories) => updateDraft({ ...draft, categories })}
            />
          ) : null}
          {tab === 'imagenes' ? <MediaEditor /> : null}
          {tab === 'seguridad' ? <SecurityEditor /> : null}
        </main>
      </div>
    </div>
  );
}

export default AdminApp;
