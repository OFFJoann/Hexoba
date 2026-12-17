import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import { useSite } from '../../hooks/useContentData';
import Button from '../ui/Button';
import ProductImage from '../ui/ProductImage';
import './HomeHero.css';

/** Hero principal: composición editorial imagen + titular con entrada escalonada. */
export function HomeHero() {
  const reduced = useReducedMotion();
  const { hero, name } = useSite();

  const container = {
    hidden: {},
    visible: { transition: { staggerChildren: reduced ? 0 : 0.09, delayChildren: 0.05 } },
  };

  const item = {
    hidden: { opacity: 0, y: reduced ? 0 : 22 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 0.61, 0.36, 1] as const } },
  };

  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="container hero__inner">
        <motion.div className="hero__content" variants={container} initial="hidden" animate="visible">
          <motion.span className="eyebrow" variants={item}>
            <Sparkles size={13} aria-hidden="true" /> {hero.eyebrow}
          </motion.span>

          <motion.h1 id="hero-title" className="hero__title" variants={item}>
            {hero.title} <em>{hero.highlight}</em>
          </motion.h1>

          <motion.p className="hero__text" variants={item}>
            {hero.description}
          </motion.p>

          <motion.div className="hero__actions" variants={item}>
            <Button to={hero.primaryCta.to} variant="primary" size="lg">
              {hero.primaryCta.label}
              <ArrowRight size={17} aria-hidden="true" />
            </Button>
            <Button to={hero.secondaryCta.to} variant="outline" size="lg">
              {hero.secondaryCta.label}
            </Button>
          </motion.div>

          <motion.dl className="hero__stats" variants={item}>
            {(hero.stats ?? []).map((stat) => (
              <div key={stat.label}>
                <dt>{stat.label}</dt>
                <dd>{stat.value}</dd>
              </div>
            ))}
          </motion.dl>
        </motion.div>

        <motion.div
          className="hero__media"
          initial={reduced ? undefined : { opacity: 0, scale: 0.97, y: 20 }}
          animate={reduced ? undefined : { opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.22, 0.61, 0.36, 1] }}
        >
          <div className="hero__frame">
            <ProductImage
              src={hero.image}
              alt={`Composición destacada de ${name}`}
              fit="cover"
              loading="eager"
              sizes="(max-width: 900px) 92vw, 560px"
            />
          </div>
          {hero.badge ? <span className="hero__badge">{hero.badge}</span> : null}
        </motion.div>
      </div>
    </section>
  );
}

export default HomeHero;
