import type { ReactNode } from 'react';
import { SearchX } from 'lucide-react';
import Button from './Button';
import './StateMessage.css';

interface StateMessageProps {
  icon?: ReactNode;
  title: string;
  description?: string;
  actionLabel?: string;
  actionTo?: string;
}

/**
 * Estado vacío / mensaje de error reutilizable:
 * usados cuando no hay resultados de búsqueda, la categoría está vacía
 * o un producto no existe (404 de producto).
 */
export function StateMessage({
  icon,
  title,
  description,
  actionLabel,
  actionTo,
}: StateMessageProps) {
  return (
    <div className="state-message" role="status">
      <span className="state-message__icon" aria-hidden="true">
        {icon ?? <SearchX size={28} strokeWidth={1.5} />}
      </span>
      <h3 className="state-message__title">{title}</h3>
      {description ? <p className="state-message__text">{description}</p> : null}
      {actionLabel && actionTo ? (
        <Button variant="outline" to={actionTo}>
          {actionLabel}
        </Button>
      ) : null}
    </div>
  );
}

export default StateMessage;
