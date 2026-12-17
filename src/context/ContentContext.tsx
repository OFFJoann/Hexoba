import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { Category, Plan, Product, SiteConfig } from '../types';
import { siteConfig as defaultSite } from '../data/siteConfig';
import { products as defaultProducts } from '../data/products';
import { categories as defaultCategories } from '../data/categories';
import { plans as defaultPlans } from '../data/plans';

export interface SiteContent {
  site: SiteConfig;
  products: Product[];
  categories: Category[];
  plans: Plan[];
  updatedAt?: string;
  revision?: number;
}

interface SaveResult {
  ok: boolean;
  error?: string;
  revision?: number;
  updatedAt?: string;
}

interface ContentContextValue {
  content: SiteContent;
  /** true mientras se carga el contenido del servidor. */
  loading: boolean;
  /** true mientras se guarda. */
  saving: boolean;
  /** Error de carga/guardado, si lo hay. */
  error: string;
  refresh: () => Promise<void>;
  save: (next: SiteContent) => Promise<SaveResult>;
  /** Indica si los datos vienen del servidor o de los valores iniciales. */
  live: boolean;
}

const fallbackContent: SiteContent = {
  site: defaultSite,
  products: defaultProducts,
  categories: defaultCategories,
  plans: defaultPlans,
};

const ContentContext = createContext<ContentContextValue | null>(null);

function isContent(value: unknown): value is SiteContent {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Partial<SiteContent>;
  return (
    Boolean(candidate.site) &&
    Array.isArray(candidate.products) &&
    Array.isArray(candidate.categories) &&
    Array.isArray(candidate.plans)
  );
}

/** Proveedor global de contenido: lee /api/content y permite guardarlo desde /admin. */
export function ContentProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState<SiteContent>(fallbackContent);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [live, setLive] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const response = await fetch('/api/content', { credentials: 'same-origin' });
      if (!response.ok) throw new Error('No se pudo cargar el contenido');
      const data: unknown = await response.json();
      if (isContent(data)) {
        setContent(data);
        setLive(true);
      }
      setError('');
    } catch {
      // Sin servidor (despliegue estático): se usan los valores iniciales.
      setLive(false);
      setError('');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const save = useCallback(async (next: SiteContent): Promise<SaveResult> => {
    setSaving(true);
    setError('');
    try {
      const response = await fetch('/api/content', {
        method: 'PUT',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(next),
      });
      const data = (await response.json()) as Partial<SaveResult> & { error?: string };
      if (!response.ok) throw new Error(data.error || 'No se pudo guardar el contenido');
      setContent(next);
      setLive(true);
      return { ok: true, revision: data.revision, updatedAt: data.updatedAt };
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : 'Error al guardar';
      setError(message);
      return { ok: false, error: message };
    } finally {
      setSaving(false);
    }
  }, []);

  const value = useMemo<ContentContextValue>(
    () => ({ content, loading, saving, error, refresh, save, live }),
    [content, loading, saving, error, refresh, save, live],
  );

  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
}

export function useContent(): ContentContextValue {
  const context = useContext(ContentContext);
  if (!context) throw new Error('useContent debe usarse dentro de ContentProvider');
  return context;
}
