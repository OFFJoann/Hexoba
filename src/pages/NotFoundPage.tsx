import { Compass, Home, LayoutGrid } from 'lucide-react';
import { useSeo } from '../hooks/useSeo';
import Button from '../components/ui/Button';
import './NotFoundPage.css';

/** Página 404 personalizada (ruta `*`). */
export function NotFoundPage() {
  useSeo({
    title: 'Página no encontrada | Hexoba',
    description: 'La página que buscas no existe o cambió de dirección.',
    canonicalPath: '/404',
  });

  return (
    <section className="not-found">
      <div className="container not-found__inner">
        <span className="not-found__code" aria-hidden="true">
          404
        </span>
        <span className="eyebrow">
          <Compass size={13} aria-hidden="true" /> Página no encontrada
        </span>
        <h1 className="not-found__title">Este enlace no lleva a ninguna parte</h1>
        <p className="not-found__text">
          Puede que el producto se haya retirado, que la dirección esté mal escrita o que hayamos
          reorganizado el catálogo.
        </p>
        <div className="not-found__actions">
          <Button to="/" variant="primary" size="lg">
            <Home size={16} aria-hidden="true" />
            Ir al inicio
          </Button>
          <Button to="/productos" variant="outline" size="lg">
            <LayoutGrid size={16} aria-hidden="true" />
            Ver catálogo
          </Button>
        </div>
      </div>
    </section>
  );
}

export default NotFoundPage;
