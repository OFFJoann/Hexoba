import { Info, ShieldCheck } from 'lucide-react';
import { usePublishedPlans, useSite } from '../hooks/useContentData';
import { useSeo } from '../hooks/useSeo';
import PageHeader from '../components/layout/PageHeader';
import PlanCard from '../components/plans/PlanCard';
import CtaBanner from '../components/home/CtaBanner';
import { Reveal } from '../components/ui/Reveal';
import './PlansPage.css';

export function PlansPage() {
  const site = useSite();
  const copy = site.copy ?? {};
  const plans = usePublishedPlans();

  useSeo({
    title: `${copy.plansTitle ?? 'Planes y paquetes'} | ${site.name}`,
    description: copy.plansSeoDescription,
    canonicalPath: '/planes',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: `Planes y paquetes | ${site.name}`,
      url: `${site.url}/planes`,
    },
  });

  return (
    <>
      <PageHeader
        eyebrow="Paquetes"
        title={copy.plansTitle ?? 'Planes y paquetes'}
        description={copy.plansDescription}
        breadcrumb={[{ label: 'Inicio', to: '/' }, { label: 'Planes' }]}
      />

      <section className="section section--tight">
        <div className="container">
          {plans.length > 0 ? (
            <div className="plans-grid">
              {plans.map((plan, index) => (
                <Reveal key={plan.id} delay={index * 0.07} className="plans-grid__item">
                  <PlanCard plan={plan} ctaLabel={copy.plansCardCta} to={`/contacto?plan=${plan.slug}`} />
                </Reveal>
              ))}
            </div>
          ) : (
            <p className="plans-empty">
              {copy.plansEmpty ??
                'No hay paquetes publicados en este momento. Vuelve pronto o consulta el catálogo completo.'}
            </p>
          )}

          <div className="plans-notice">
            <span className="plans-notice__icon" aria-hidden="true">
              <Info size={18} />
            </span>
            <div>
              <strong>{copy.plansNoticeTitle ?? 'Sin pagos en línea por ahora.'}</strong>
              <p>{copy.plansNoticeText}</p>
            </div>
            <span className="plans-notice__icon plans-notice__icon--success" aria-hidden="true">
              <ShieldCheck size={18} />
            </span>
            <div>
              <strong>{copy.plansGuaranteeTitle ?? 'Acompañamiento incluido.'}</strong>
              <p>{copy.plansGuaranteeText}</p>
            </div>
          </div>
        </div>
      </section>

      <CtaBanner />
    </>
  );
}

export default PlansPage;
