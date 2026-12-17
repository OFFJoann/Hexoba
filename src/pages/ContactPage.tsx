import { useMemo, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Clock, Mail, MapPin, MessageCircle, Phone, Send } from 'lucide-react';
import { useProductBySlug, usePublishedPlans, useSite } from '../hooks/useContentData';
import { useSeo } from '../hooks/useSeo';
import PageHeader from '../components/layout/PageHeader';
import Button from '../components/ui/Button';
import './ContactPage.css';

const EMPTY = { name: '', phone: '', message: '' };

export function ContactPage() {
  const [searchParams] = useSearchParams();
  const [form, setForm] = useState(EMPTY);
  const [feedback, setFeedback] = useState('');
  const site = useSite();
  const copy = site.copy ?? {};

  const planSlug = searchParams.get('plan');
  const productSlug = searchParams.get('producto');
  const plans = usePublishedPlans();
  const product = useProductBySlug(productSlug ?? undefined);

  /** Contexto precargado desde ?plan= o ?producto=. */
  const context = useMemo(() => {
    if (planSlug) {
      const plan = plans.find((item) => item.slug === planSlug);
      if (plan) return `Paquete: ${plan.name} (${plan.slug})`;
    }
    if (product) {
      return `Producto: ${product.name} (${site.url}/productos/${product.slug})`;
    }
    return '';
  }, [planSlug, plans, product, site.url]);

  useSeo({
    title: `Contacto | ${site.name}`,
    description:
      copy.contactSeoDescription ??
      'Agenda una demo de Hexoba. Escríbenos para consultar módulos, paquetes, precios e implementación.',
    canonicalPath: '/contacto',
  });

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const body = [
      `Hola ${site.name}, quiero hacer una consulta.`,
      '',
      `Nombre: ${form.name}`,
      `Número: ${form.phone}`,
      context ? `Contexto: ${context}` : '',
      '',
      `Mensaje: ${form.message}`,
    ]
      .filter(Boolean)
      .join('\n');

    const whatsappNumber = (site.contact.whatsapp || '').replace(/\D/g, '');
    window.open(`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(body)}`, '_blank', 'noopener,noreferrer');
    setFeedback(
      (copy.contactFeedback ??
        'Se abrió WhatsApp con tu mensaje listo para enviar al equipo de {name}.').replace(
        '{name}',
        site.name,
      ),
    );
    setForm(EMPTY);
  };

  const contactItems = [
    {
      icon: Mail,
      label: 'Correo',
      value: site.contact.email,
      href: `mailto:${site.contact.email}`,
    },
    {
      icon: Phone,
      label: 'Teléfono',
      value: site.contact.phone,
      href: `tel:${site.contact.phone.replace(/\s/g, '')}`,
    },
    {
      icon: MessageCircle,
      label: 'WhatsApp',
      value: `+${site.contact.whatsapp}`,
      href: `https://wa.me/${site.contact.whatsapp}`,
    },
    { icon: MapPin, label: 'Dirección', value: site.contact.address },
    { icon: Clock, label: 'Horario', value: site.contact.hours },
  ];

  return (
    <>
      <PageHeader
        eyebrow="Contacto"
        title={copy.contactTitle ?? 'Hablemos'}
        description={copy.contactDescription}
        breadcrumb={[{ label: 'Inicio', to: '/' }, { label: 'Contacto' }]}
      />

      <section className="section section--tight contact">
        <div className="container contact__grid">
          <div className="contact__info">
            <h2 className="contact__title">Datos de contacto</h2>
            <ul className="contact__list">
              {contactItems.map(({ icon: Icon, label, value, href }) => (
                <li key={label} className="contact__item">
                  <span className="contact__icon" aria-hidden="true">
                    <Icon size={17} />
                  </span>
                  <div>
                    <p className="contact__label">{label}</p>
                    {href ? (
                      <a
                        href={href}
                        target={href.startsWith('http') ? '_blank' : undefined}
                        rel={href.startsWith('http') ? 'noopener noreferrer' : undefined}
                      >
                        {value}
                      </a>
                    ) : (
                      <p>{value}</p>
                    )}
                  </div>
                </li>
              ))}
            </ul>

            <div className="contact__social">
              <p className="contact__label">{copy.contactSocialLabel ?? 'Síguenos'}</p>
              <ul>
                {site.social.map((social) => (
                  <li key={social.label}>
                    <a
                      href={social.url}
                      target={social.url.startsWith('http') ? '_blank' : undefined}
                      rel={social.url.startsWith('http') ? 'noopener noreferrer' : undefined}
                    >
                      {social.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <form className="contact__form" onSubmit={onSubmit} noValidate={false}>
            <h2 className="contact__title">{copy.contactFormTitle ?? 'Envíanos un mensaje'}</h2>

            {context ? (
              <p className="contact__context">
                {copy.contactContext ?? 'Estás consultando por:'} <strong>{context}</strong>
              </p>
            ) : null}

            <div className="contact__field">
              <label htmlFor="contact-name">Nombre</label>
              <input
                id="contact-name"
                name="name"
                type="text"
                required
                autoComplete="name"
                placeholder="Tu nombre completo"
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
              />
            </div>

                        <div className="contact__field">
              <label htmlFor="contact-phone">Número de contacto</label>
              <input
                id="contact-phone"
                name="phone"
                type="tel"
                required
                autoComplete="tel"
                inputMode="tel"
                placeholder="+57 300 000 0000"
                value={form.phone}
                onChange={(event) => setForm({ ...form, phone: event.target.value })}
              />
            </div>

            <div className="contact__field">
              <label htmlFor="contact-message">Mensaje</label>
              <textarea
                id="contact-message"
                name="message"
                required
                rows={5}
                placeholder={copy.contactMessagePlaceholder}
                value={form.message}
                onChange={(event) => setForm({ ...form, message: event.target.value })}
              />
            </div>

            <Button type="submit" variant="primary" size="lg" fullWidth>
              <Send size={16} aria-hidden="true" />
              {copy.contactSubmit ?? 'Enviar por WhatsApp'}
            </Button>

            <p className="contact__hint">{copy.contactHint}</p>

            {feedback ? (
              <p className="contact__feedback" role="status" aria-live="polite">
                {feedback}
              </p>
            ) : null}
          </form>
        </div>
      </section>
    </>
  );
}

export default ContactPage;
