import type { Plan } from '../types';
import seed from '../../data/seed.json' with { type: 'json' };

/** Paquetes iniciales (fallback). Adminístralos desde /admin → Paquetes. */
export const plans = seed.plans as unknown as Plan[];

/** Devuelve los planes publicados, ordenados. */
export function getPublishedPlans(): Plan[] {
  return plans.filter((plan) => plan.published).sort((a, b) => a.order - b.order);
}
