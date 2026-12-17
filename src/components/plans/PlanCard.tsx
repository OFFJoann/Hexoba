import { Check } from 'lucide-react';
import type { CurrencyCode } from '../../types';
import { formatPrice, getDiscountPercent } from '../../utils/format';
import Button from '../ui/Button';
import './PlanCard.css';

export interface PlanCardData {
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  period?: string;
  currency: CurrencyCode;
  benefits: string[];
  highlight?: boolean;
  badge?: string;
}

interface PlanCardProps {
  plan: PlanCardData;
  ctaLabel?: string;
  onCta?: () => void;
  to?: string;
}

/** Tarjeta comparable de plan/paquete. */
export function PlanCard({ plan, ctaLabel, onCta, to }: PlanCardProps) {
  const discount = getDiscountPercent(plan.price, plan.originalPrice);

  return (
    <article className={`plan-card ${plan.highlight ? 'plan-card--highlight' : ''}`}>
      {plan.badge ? <span className="plan-card__badge">{plan.badge}</span> : null}

      <header className="plan-card__header">
        <h3 className="plan-card__name">{plan.name}</h3>
        <p className="plan-card__description">{plan.description}</p>
      </header>

      <div className="plan-card__price">
        <span className="plan-card__amount">{formatPrice(plan.price, plan.currency)}</span>
        {plan.period ? <span className="plan-card__period">{plan.period}</span> : null}
        {discount > 0 && plan.originalPrice ? (
          <span className="plan-card__discount">
            <s>{formatPrice(plan.originalPrice, plan.currency)}</s> · Ahorras {discount}%
          </span>
        ) : null}
      </div>

      <ul className="plan-card__benefits">
        {plan.benefits.map((benefit) => (
          <li key={benefit}>
            <Check size={16} aria-hidden="true" />
            <span>{benefit}</span>
          </li>
        ))}
      </ul>

      {to ? (
        <Button
          to={to}
          variant={plan.highlight ? 'primary' : 'outline'}
          fullWidth
          className="plan-card__cta"
        >
          {ctaLabel ?? 'Solicitar este paquete'}
        </Button>
      ) : (
        <Button
          onClick={onCta}
          variant={plan.highlight ? 'primary' : 'outline'}
          fullWidth
          className="plan-card__cta"
        >
          {ctaLabel ?? 'Solicitar este paquete'}
        </Button>
      )}
    </article>
  );
}

export default PlanCard;
