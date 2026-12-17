import {
  Zap,
  ShieldCheck,
  Plug,
  Clock,
  Sparkles,
  type LucideIcon,
} from 'lucide-react';
import { useSite } from '../../hooks/useContentData';
import { Reveal } from '../ui/Reveal';
import ProductImage from '../ui/ProductImage';
import './BrandStory.css';

const ICONS: Record<string, LucideIcon> = {
  zap: Zap,
  'shield-check': ShieldCheck,
  plug: Plug,
  clock: Clock,
  leaf: Sparkles,
  package: Sparkles,
  truck: Sparkles,
};

/** Sección de marca: historia, imagen y diferenciadores. */
export function BrandStory() {
  const { brand } = useSite();

  return (
    <section className="section brand" aria-labelledby="marca-title">
      <div className="container brand__inner">
        <Reveal className="brand__media" direction="left">
          <div className="brand__frame">
            <ProductImage
              src={brand.image}
              alt="Equipo de Hexoba trabajando en la plataforma"
              sizes="(max-width: 900px) 92vw, 520px"
            />
          </div>
        </Reveal>

        <div className="brand__content">
          <Reveal>
            <span className="eyebrow">{brand.eyebrow}</span>
            <h2 id="marca-title" className="brand__title">
              {brand.title}
            </h2>
            {brand.paragraphs.map((paragraph) => (
              <p key={paragraph} className="brand__text">
                {paragraph}
              </p>
            ))}
          </Reveal>

          <ul className="brand__benefits">
            {brand.benefits.map((benefit, index) => {
              const Icon = ICONS[benefit.icon] ?? Sparkles;
              return (
                <Reveal as="li" key={benefit.title} delay={index * 0.06} className="brand__benefit">
                  <span className="brand__benefit-icon" aria-hidden="true">
                    <Icon size={18} strokeWidth={1.7} />
                  </span>
                  <div>
                    <h3 className="brand__benefit-title">{benefit.title}</h3>
                    <p className="brand__benefit-text">{benefit.description}</p>
                  </div>
                </Reveal>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}

export default BrandStory;
