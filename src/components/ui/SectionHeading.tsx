import type { ReactNode } from 'react';

interface SectionHeadingProps {
  /** id del <h2>, útil para `aria-labelledby` en la sección contenedora. */
  id?: string;
  eyebrow?: string;
  title: string;
  description?: string;
  align?: 'left' | 'center';
  action?: ReactNode;
}

/** Encabezado de sección reutilizable (eyebrow + título + descripción + acción). */
export function SectionHeading({
  id,
  eyebrow,
  title,
  description,
  align = 'left',
  action,
}: SectionHeadingProps) {
  return (
    <header className={`section-heading ${align === 'center' ? 'section-heading--center' : ''}`}>
      {eyebrow ? <span className="eyebrow">{eyebrow}</span> : null}
      <h2 id={id} className="section-heading__title">
        {title}
      </h2>
      {description ? <p className="section-heading__text">{description}</p> : null}
      {action ? <div className="section-heading__action">{action}</div> : null}
    </header>
  );
}

export default SectionHeading;
