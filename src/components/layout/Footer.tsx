import { Link } from 'react-router-dom';
import { useMemo } from 'react';
import {
  Instagram,
  Facebook,
  Youtube,
  Mail,
  MapPin,
  Phone,
  Clock,
  Linkedin,
  Twitter,
} from 'lucide-react';
import type { ComponentType } from 'react';
import { usePublishedCategories, useSite } from '../../hooks/useContentData';
import { BrandMark } from './Header';
import './Footer.css';

const ICONS: Record<string, ComponentType<{ size?: number | string; strokeWidth?: number }>> = {
  instagram: Instagram,
  facebook: Facebook,
  youtube: Youtube,
  linkedin: Linkedin,
  x: Twitter,
  twitter: Twitter,
};

/** Pie de página: marca, navegación, categorías, contacto y aviso de privacidad. */
export function Footer() {
  const site = useSite();
  const categories = usePublishedCategories().slice(0, 4);
  const navItems = useMemo(() => site.nav.filter((item) => item.to !== '/planes'), [site.nav]);
  const year = new Date().getFullYear();
  const social = site.social?.filter((item) => item.label && item.url) ?? [];

  return (
    <footer className="site-footer">
      <div className="container site-footer__inner">
        <div className="site-footer__brand">
          <Link to="/" className="site-footer__logo" aria-label={`${site.name}, ir al inicio`}>
            <BrandMark />
          </Link>
          <p className="site-footer__tagline">{site.tagline}</p>
          <p className="site-footer__text">{site.description}</p>
          <ul className="site-footer__social" aria-label="Redes sociales">
            {social.map((item) => {
              const Icon = ICONS[item.icon] ?? Mail;
              return (
                <li key={item.label}>
                  <a
                    href={item.url}
                    target={item.url.startsWith('http') ? '_blank' : undefined}
                    rel={item.url.startsWith('http') ? 'noopener noreferrer' : undefined}
                    aria-label={item.label}
                  >
                    <Icon size={18} strokeWidth={1.7} />
                  </a>
                </li>
              );
            })}
          </ul>
        </div>

        <nav className="site-footer__col" aria-label="Navegación del pie">
          <p className="site-footer__title">Navegación</p>
          <ul>
            {navItems.map((item) => (
              <li key={item.to}>
                <Link to={item.to}>{item.label}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav className="site-footer__col" aria-label="Categorías del pie">
          <p className="site-footer__title">Categorías</p>
          <ul>
            {categories.map((category) => (
              <li key={category.slug}>
                <Link to={`/categoria/${category.slug}`}>{category.name}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="site-footer__col">
          <p className="site-footer__title">Contacto</p>
          <ul className="site-footer__contact">
            <li>
              <MapPin size={16} aria-hidden="true" />
              <span>{site.contact.address}</span>
            </li>
            <li>
              <Phone size={16} aria-hidden="true" />
              <a href={`tel:${site.contact.phone.replace(/\s/g, '')}`}>
                {site.contact.phone}
              </a>
            </li>
            <li>
              <Mail size={16} aria-hidden="true" />
              <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a>
            </li>
            <li>
              <Clock size={16} aria-hidden="true" />
              <span>{site.contact.hours}</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="container site-footer__bottom">
        <p>
          © {year} {site.name}. Todos los derechos reservados.
        </p>
        <p className="site-footer__legal">{site.footerNote}</p>
      </div>
    </footer>
  );
}

export default Footer;