import Breadcrumb, { type BreadcrumbItem } from './Breadcrumb';
import './PageHeader.css';

interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  description?: string;
  breadcrumb?: BreadcrumbItem[];
}

/** Cabecera de página con migas de pan y tipografía editorial. */
export function PageHeader({ eyebrow, title, description, breadcrumb }: PageHeaderProps) {
  return (
    <header className="page-header">
      <div className="container">
        {breadcrumb && breadcrumb.length > 0 ? <Breadcrumb items={breadcrumb} /> : null}
        {eyebrow ? <span className="eyebrow">{eyebrow}</span> : null}
        <h1 className="page-header__title">{title}</h1>
        {description ? <p className="page-header__description">{description}</p> : null}
      </div>
    </header>
  );
}

export default PageHeader;
