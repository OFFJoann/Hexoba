import { ArrowRight } from 'lucide-react';
import { useSite } from '../../hooks/useContentData';
import Button from '../ui/Button';
import { Reveal } from '../ui/Reveal';
import './CtaBanner.css';

/** Llamada a la acción final antes del pie de página. */
export function CtaBanner() {
  const { cta } = useSite();

  return (
    <section className="section cta-section" aria-labelledby="cta-title">
      <div className="container">
        <Reveal className="cta-banner" direction="scale">
          <div className="cta-banner__content">
            <h2 id="cta-title" className="cta-banner__title">
              {cta.title}
            </h2>
            <p className="cta-banner__text">{cta.description}</p>
          </div>
          <div className="cta-banner__actions">
            <Button to={cta.primaryCta.to} variant="primary" size="lg">
              {cta.primaryCta.label}
              <ArrowRight size={17} aria-hidden="true" />
            </Button>
            <Button to={cta.secondaryCta.to} variant="outline" size="lg" className="cta-banner__ghost">
              {cta.secondaryCta.label}
            </Button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export default CtaBanner;
