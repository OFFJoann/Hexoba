import { Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import ScrollToTop from './ScrollToTop';
import './Layout.css';

/** Indicador de carga para las rutas con import diferido (React.lazy). */
export function PageLoader() {
  return (
    <div className="page-loader" role="status" aria-live="polite">
      <span className="page-loader__spinner" aria-hidden="true" />
      <span className="visually-hidden">Cargando página…</span>
    </div>
  );
}

/** Estructura común: skip-link + header + contenido + footer. */
export function Layout() {
  return (
    <>
      <ScrollToTop />
      <a className="skip-link" href="#contenido">
        Saltar al contenido principal
      </a>
      <Header />
      <main id="contenido" className="site-main" tabIndex={-1}>
        <Suspense fallback={<PageLoader />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}

export default Layout;
