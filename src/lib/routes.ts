import type { Category, Service, Track } from './types';

export type Route =
  | { page: 'home' | 'faq' | 'terms' }
  | { page: 'track'; track: Track }
  | { page: 'category'; id: string }
  | { page: 'admin'; path: string };

export function parseRoute(hash: string): Route {
  const [first = '', second = ''] = hash.replace(/^#\/?/, '').split('?')[0].split('/');
  if (first === 'admin') return { page: 'admin', path: second };
  if (first === 'design') return { page: 'track', track: 'design' };
  if (first === 'development') return { page: 'track', track: 'dev' };
  if (first === 'services' && second) return { page: 'category', id: decodeURIComponent(second) };
  if (first === 'faq' || first === 'terms') return { page: first };
  return { page: 'home' };
}

export const trackHref = (t: Track) => (t === 'dev' ? '#/development' : '#/design');
export const categoryHref = (id: string) => `#/services/${encodeURIComponent(id)}`;

/** Sections saved before doors existed carry no track; only the websites one is development. */
export const trackOf = (c: Category): Track => c.track ?? (c.id === 'web' ? 'dev' : 'design');

export interface Pick { service: Service; category: Category }

/** Recommended services: the ones switched on in the admin, or anything with a badge until some are. */
export function picksFrom(catalog: Category[]): Pick[] {
  const all = catalog.flatMap(category => category.services.map(service => ({ service, category })));
  const chosen = all.filter(p => p.service.featured);
  return chosen.length ? chosen : all.filter(p => p.service.badge);
}

export const fullName = (s: Service) => (s.tier ? `${s.name} package` : s.name);
