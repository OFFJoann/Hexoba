import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X, ChevronDown, ArrowUpRight, Moon, Sun } from 'lucide-react';
import { usePublishedCategories, useSite } from '../../hooks/useContentData';
import { useBodyScrollLock, useEscapeKey, useScrolledPast } from '../../hooks/useUi';
import { useTheme } from '../../hooks/useTheme';
import Button from '../ui/Button';
import './Header.css';

export function BrandMark() {
  const site = useSite();
  return (
    <span className="brand">
      {site.logoUrl ? (
        <img className="brand__logo-img" src={site.logoUrl} alt="" aria-hidden="true" />
      ) : (
        <svg className="brand__mark" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
          <path
            d="M32 6 55 19v26L32 58 9 45V19z"
            fill="none"
            stroke="currentColor"
            strokeWidth="5"
            strokeLinejoin="round"
          />
          <path
            d="M25 22v20M41 22 28 32l13 10"
            fill="none"
            stroke="currentColor"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
      <span className="brand__name">{site.name}</span>
    </span>
  );
}

/**
 * Header de la aplicación:
 * - sticky con estado adaptado al desplazamiento (borde + superficie translúcida),
 * - enlaces de navegación con estado activo,
 * - desplegable de categorías en escritorio,
 * - menú móvil accesible (Escape para cerrar, bloqueo de scroll, cierre al navegar).
 */
export function Header() {
  const site = useSite();
  const { theme, toggleTheme } = useTheme();
  const scrolled = useScrolledPast(12);
  const [menuOpen, setMenuOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const location = useLocation();
  const firstMobileLink = useRef<HTMLAnchorElement>(null);
  const dropdownRef = useRef<HTMLLIElement>(null);
  const categories = usePublishedCategories();
  const navItems = useMemo(() => site.nav.filter((item) => item.to !== '/planes'), [site.nav]);
  const themeLabel = theme === 'dark' ? 'Activar modo claro' : 'Activar modo oscuro';

  useBodyScrollLock(menuOpen);
  useEscapeKey(menuOpen, () => setMenuOpen(false));
  useEscapeKey(categoriesOpen, () => setCategoriesOpen(false));

  // Cerrar el desplegable al hacer clic fuera de él.
  useEffect(() => {
    if (!categoriesOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!dropdownRef.current?.contains(event.target as Node)) setCategoriesOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [categoriesOpen]);

  // Cerrar menús al cambiar de ruta.
  useEffect(() => {
    setMenuOpen(false);
    setCategoriesOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (menuOpen) firstMobileLink.current?.focus();
  }, [menuOpen]);

  return (
    <header className={`site-header ${scrolled || menuOpen ? 'site-header--stuck' : ''}`}>
      <div className="container site-header__inner">
        <Link to="/" className="site-header__logo" aria-label={`${site.name}, ir al inicio`}>
          <BrandMark />
        </Link>

        <nav className="site-header__nav" aria-label="Navegación principal">
          <ul className="site-header__list">
            {navItems.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `site-header__link ${isActive ? 'is-active' : ''}`
                  }
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
            <li className="site-header__dropdown" ref={dropdownRef}>
              <button
                type="button"
                className="site-header__link site-header__trigger"
                aria-expanded={categoriesOpen}
                aria-haspopup="true"
                onClick={() => setCategoriesOpen((open) => !open)}
              >
                Categorías
                <ChevronDown size={14} aria-hidden="true" />
              </button>
              <ul
                className={`site-header__menu ${categoriesOpen ? 'is-open' : ''}`}
                aria-label="Categorías de productos"
              >
                {categories.map((category) => (
                  <li key={category.slug}>
                    <Link to={`/categoria/${category.slug}`}>
                      <span>{category.name}</span>
                      <ArrowUpRight size={14} aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            </li>
          </ul>
        </nav>

        <div className="site-header__actions">
          <button
            type="button"
            className="site-header__icon-btn"
            aria-label={themeLabel}
            aria-pressed={theme === 'dark'}
            title={themeLabel}
            onClick={toggleTheme}
          >
            {theme === 'dark' ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
          </button>
          <Button to={site.headerCta.to} variant="primary" size="sm" className="site-header__cta">
            {site.headerCta.label}
          </Button>
          <button
            type="button"
            className="site-header__burger"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Menú móvil */}
      <div
        id="mobile-menu"
        className={`mobile-menu ${menuOpen ? 'is-open' : ''}`}
        hidden={!menuOpen}
      >
        <nav className="container mobile-menu__inner" aria-label="Navegación móvil">
          <ul className="mobile-menu__list">
            {navItems.map((item, index) => (
              <li key={item.to} style={{ transitionDelay: `${index * 40}ms` }}>
                <NavLink
                  ref={index === 0 ? firstMobileLink : undefined}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) => `mobile-menu__link ${isActive ? 'is-active' : ''}`}
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>

          <p className="mobile-menu__label">Categorías</p>
          <ul className="mobile-menu__categories">
            {categories.map((category) => (
              <li key={category.slug}>
                <Link to={`/categoria/${category.slug}`}>{category.name}</Link>
              </li>
            ))}
          </ul>

          <Button to={site.headerCta.to} variant="primary" fullWidth>
            {site.headerCta.label}
          </Button>
        </nav>
      </div>
    </header>
  );
}

export default Header;
