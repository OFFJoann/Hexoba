/**
 * Tipos del dominio de la marca.
 * Cualquier nuevo campo del catálogo debe definirse aquí primero.
 */

export type CurrencyCode = 'COP' | 'USD' | 'EUR' | 'MXN';

export interface SEOData {
  title?: string;
  description?: string;
  image?: string;
  keywords?: string[];
}

export interface Category {
  id: string;
  /** Slug usado en la URL /categoria/:slug */
  slug: string;
  name: string;
  shortDescription: string;
  /** Imagen de la tarjeta dentro de /images/categories/ */
  image: string;
  order: number;
  published: boolean;
  seo?: SEOData;
}

export interface Specification {
  label: string;
  value: string;
}

export interface VariantOption {
  id: string;
  label: string;
  available: boolean;
}

export interface ProductVariant {
  /** Nombre del tipo de variante: "Plan", "Despliegue", "Módulo"... */
  type: string;
  options: VariantOption[];
}

export interface Product {
  /** Identificador único estable, ej. "prod-001". */
  id: string;
  /** Slug único usado en la URL /productos/:slug. */
  slug: string;
  name: string;
  shortDescription: string;
  /** Párrafos de la descripción completa. */
  fullDescription: string[];
  price: number;
  /** Precio anterior para mostrar descuento. Opcional. */
  originalPrice?: number;
  /** Periodicidad del precio, ej. "por mes" o "pago único". Opcional. */
  billingPeriod?: string;
  currency: CurrencyCode;
  /** Slug de la categoría a la que pertenece. */
  category: string;
  subcategory?: string;
  /**
   * Rutas de las imágenes relativas a `public/`.
   * La primera posición es la imagen principal; el resto forman la galería.
   * Ej: "/images/products/hexoba-core/portada.svg"
   */
  images: string[];
  /** Texto alternativo base (si no existe se usa el nombre del producto). */
  imageAlt?: string;
  /** URL de video demostrativo (YouTube, Vimeo o archivo mp4/webm). Opcional. */
  videoUrl?: string;
  /** URL del demo interactivo del sistema (se muestra en un modal). Opcional. */
  demoUrl?: string;
  tags: string[];
  features: string[];
  specifications: Specification[];
  variants?: ProductVariant[];
  /** Paquetes/precios propios de esta solución. */
  plans?: ProductPlan[];
  published: boolean;
  featured: boolean;
  /** Orden de aparición en listados (menor = primero). */
  order: number;
  seo?: SEOData;
}

export interface Plan {
  id: string;
  slug: string;
  name: string;
  description: string;
  /** Precio del paquete. */
  price: number;
  /** Precio anterior para mostrar descuento. Opcional. */
  originalPrice?: number;
  /** Etiqueta de periodicidad, ej. "pago único" / "por mes". Opcional. */
  period?: string;
  currency: CurrencyCode;
  benefits: string[];
  /** Marca el plan destacado/como recomendado. */
  highlight?: boolean;
  badge?: string;
  order: number;
  published: boolean;
}

/** Paquete/plan asociado a un producto específico. */
export interface ProductPlan {
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  period?: string;
  currency: CurrencyCode;
  benefits: string[];
  highlight?: boolean;
  badge?: string;
  order: number;
  published: boolean;
}

export interface NavLinkItem {
  label: string;
  to: string;
}

export interface SocialLink {
  label: string;
  url: string;
  /** Nombre del icono de Lucide: "instagram" | "facebook" | "x" | "youtube" | "linkedin" | "mail" | "whatsapp" */
  icon: string;
}

export interface HeroContent {
  eyebrow: string;
  title: string;
  highlight: string;
  description: string;
  image: string;
  primaryCta: NavLinkItem;
  secondaryCta: NavLinkItem;
  badge?: string;
  stats?: { label: string; value: string }[];
}

export interface HomeContent {
  featuredEyebrow?: string;
  featuredTitle?: string;
  featuredDescription?: string;
  categoriesEyebrow?: string;
  categoriesTitle?: string;
  categoriesDescription?: string;
}

export interface BrandSection {
  eyebrow: string;
  title: string;
  paragraphs: string[];
  image: string;
  benefits: { title: string; description: string; icon: string }[];
}

export interface CtaSection {
  title: string;
  description: string;
  primaryCta: NavLinkItem;
  secondaryCta: NavLinkItem;
}

export interface SiteConfig {
  name: string;
  /** URL del logo (imagen). Si está vacío se usa el isotipo SVG por defecto. */
  logoUrl?: string;
  tagline: string;
  description: string;
  url: string;
  locale: string;
  nav: NavLinkItem[];
  headerCta: NavLinkItem;
  hero: HeroContent;
  home?: HomeContent;
  brand: BrandSection;
  cta: CtaSection;
  contact: {
    email: string;
    phone: string;
    whatsapp: string;
    address: string;
    hours: string;
  };
  social: SocialLink[];
  legal: { label: string; to: string }[];
  footerNote: string;
  /** Textos sueltos de páginas y componentes, editables desde el panel. */
  copy?: Record<string, string>;
  seo: SEOData;
}
