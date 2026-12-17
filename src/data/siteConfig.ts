import type { SiteConfig } from '../types';
import seed from '../../data/seed.json' with { type: 'json' };

/**
 * Valores iniciales de la marca (usados como fallback cuando el servidor del
 * panel no está disponible, por ejemplo en un despliegue puramente estático).
 *
 * La fuente de verdad en producción es `data/content.json`, administrada desde
 * /admin. Para cambiar estos valores de forma permanente, usa el panel; para
 * restablecer los valores de fábrica, copia `data/seed.json` sobre `data/content.json`.
 */
export const siteConfig = seed.site as unknown as SiteConfig;
