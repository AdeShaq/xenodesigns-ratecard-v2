import AnimatedContent from '../../components/reactbits/AnimatedContent';
import { EstimateTag } from '../../components/ui/Estimate';
import { lo } from '../../lib/money';
import { categoryHref, picksFrom, trackHref, trackOf, type Pick } from '../../lib/routes';
import { useStore } from '../../lib/store';
import type { Category, Track } from '../../lib/types';
import PackageStack from '../catalog/PackageStack';
import ServiceCard from '../catalog/ServiceCard';

export const Wrap = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
  <div className={`mx-auto max-w-7xl px-5 sm:px-8 ${className}`}>{children}</div>
);
const GRID = 'grid gap-4 sm:grid-cols-2 lg:grid-cols-3';
const reveal = { distance: 44, stagger: 0.08, duration: 0.9, ease: 'power3.out', threshold: 0.08 } as const;

/** Recommended services, ready to add. */
export function Picks({ picks, heading, intro }: { picks: Pick[]; heading: string; intro?: string }) {
  if (!picks.length) return null;
  return (
    <section className="pt-20 sm:pt-28">
      <Wrap>
        <h2 className="display max-w-3xl text-[clamp(1.75rem,4.6vw,3.5rem)]">{heading}</h2>
        {intro && <p className="mt-3 max-w-xl text-lg text-mist">{intro}</p>}
        <AnimatedContent className={`mt-8 ${picks.length === 2 || picks.length === 4 ? 'grid gap-4 md:grid-cols-2' : GRID}`} {...reveal}>
          {picks.map(({ service }) => <ServiceCard key={service.id} s={service} />)}
        </AnimatedContent>
      </Wrap>
    </section>
  );
}

/** Links to each category page, with what's inside and where estimates start. */
export function CategoryCards({ categories }: { categories: Category[] }) {
  const { money, priceOf } = useStore();
  return (
    <AnimatedContent className={`grid gap-4 md:grid-cols-2 ${categories.length % 3 === 0 ? 'lg:grid-cols-3' : ''}`} {...reveal}>
      {categories.map(c => {
        const prices = c.services.map(s => lo(priceOf(s))).filter(n => n > 0);
        return (
          <a key={c.id} href={categoryHref(c.id)} className="group card relative flex min-h-64 flex-col overflow-hidden p-6 transition-[border-color,transform] duration-500 hover:-translate-y-1 hover:border-bright sm:p-8">
            <span aria-hidden className="absolute inset-0 origin-bottom scale-y-0 bg-[linear-gradient(0deg,#1e3fd8,#3d74f5)] transition-transform duration-500 ease-[cubic-bezier(.2,.8,.2,1)] group-hover:scale-y-100 group-focus-visible:scale-y-100" />
            <span className="relative flex flex-1 flex-col group-hover:[--color-mist:#dbe6ff] group-focus-visible:[--color-mist:#dbe6ff]">
              <span className="display text-[clamp(1.75rem,3.4vw,2.6rem)]">{c.title}</span>
              <span className="mt-3 max-w-md text-mist transition-colors duration-500">{c.intro}</span>
              <span className="mt-auto flex flex-wrap items-end justify-between gap-4 pt-8">
                {prices.length > 0 ? <span><EstimateTag className="mb-2" /><span className="figure block text-xl">from {money(Math.min(...prices))}</span></span> : <span />}
                <span className="font-semibold underline underline-offset-4">See {c.services.length} {c.services.length === 1 ? 'option' : 'options'}</span>
              </span>
            </span>
          </a>
        );
      })}
    </AnimatedContent>
  );
}

/** Everything in one category: packages first, then single services. */
export function CategoryBody({ category }: { category: Category }) {
  const packages = category.services.filter(s => s.tier);
  const singles = category.services.filter(s => !s.tier);
  return (
    <div className="pt-12">
      {packages.length > 0 && <div className="mx-auto max-w-6xl px-3 sm:px-8"><PackageStack services={packages} /></div>}
      {singles.length > 0 && (
        <Wrap>
          {packages.length > 0 && <h2 className="display mb-6 mt-6 text-3xl">Need just one piece?</h2>}
          <AnimatedContent className={GRID} {...reveal}>{singles.map(s => <ServiceCard key={s.id} s={s} />)}</AnimatedContent>
        </Wrap>
      )}
    </div>
  );
}

export function useTrack(track: Track) {
  const { catalog, site } = useStore();
  const categories = catalog.filter(c => trackOf(c) === track);
  return { categories, picks: picksFrom(catalog).filter(p => trackOf(p.category) === track), text: site.tracks[track], href: trackHref(track) };
}
