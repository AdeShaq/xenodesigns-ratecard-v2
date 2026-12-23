import { useRef } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import CardSwap, { Card } from '../../components/reactbits/CardSwap';
import { EstimateTag } from '../../components/ui/Estimate';
import { lo } from '../../lib/money';
import { categoryHref, fullName, picksFrom, trackHref } from '../../lib/routes';
import { prefersReducedMotion } from '../../lib/motion';
import { useStore } from '../../lib/store';

const TIER_TINT: Record<string, string> = {
  bronze: 'linear-gradient(160deg, #2b2b2b 0%, #121212 100%)',
  silver: 'linear-gradient(160deg, #56627a 0%, #2a303c 100%)',
  gold: 'linear-gradient(160deg, #3d74f5 0%, #1e3fd8 100%)',
  diamond: 'linear-gradient(160deg, #ffffff 0%, #dfe6f5 100%)',
};

export default function Hero() {
  const { catalog, site, money, priceOf } = useStore();
  const picks = picksFrom(catalog).slice(0, 4);
  const prices = catalog.flatMap(c => c.services.map(x => lo(priceOf(x)))).filter(n => n > 0);
  const root = useRef<HTMLElement>(null);

  // One load sequence: headline lines rise out of a mask, then copy and buttons follow.
  useGSAP(() => {
    if (prefersReducedMotion()) return;
    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    tl.from('[data-line] > span', { yPercent: 110, duration: 1.1, stagger: 0.09, delay: 0.35 })
      .from('[data-fade]', { opacity: 0, y: 18, duration: 0.8, stagger: 0.08 }, '-=0.7')
      .from('[data-cards]', { opacity: 0, x: 60, duration: 1.2 }, '-=0.9');
  }, { scope: root });

  return (
    <section ref={root} className="relative overflow-hidden lg:min-h-[100svh]">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 pt-32 pb-20 sm:px-8 lg:min-h-[100svh] lg:grid-cols-[1.1fr_1fr] lg:pt-24">
        <div>
          <p data-fade className="chip bg-white/10 text-mist">
            <span className="size-1.5 rounded-full bg-bright" /> {site.hero.badge}
          </p>
          <h1 className="display mt-6 text-[clamp(2.5rem,4.7vw,4.5rem)]">
            {site.hero.headline.map((l, i) => (
              <span key={i} data-line className="block overflow-hidden pb-[0.08em]"><span className="block">{l}</span></span>
            ))}
          </h1>
          <p data-fade className="mt-6 max-w-xl text-lg text-mist">
            {site.hero.intro}
          </p>
          <div data-fade className="mt-8 flex flex-wrap gap-3">
            <a className="btn btn-accent" href={trackHref('design')}>{site.tracks.design.name} services</a>
            <a className="btn btn-ghost" href={trackHref('dev')}>{site.tracks.dev.name} services</a>
          </div>
          <dl data-fade className="mt-12 grid max-w-lg grid-cols-3 gap-4 border-t border-line pt-6 text-sm sm:gap-6">
            <div><dt className="text-mist">Estimates from</dt><dd className="figure mt-1 text-base sm:text-xl">{money(prices.length ? Math.min(...prices) : 0)}</dd></div>
            <div><dt className="text-mist">Typical timeline</dt><dd className="figure mt-1 text-base sm:text-xl">{site.hero.delivery}</dd></div>
            <div><dt className="text-mist">To start</dt><dd className="figure mt-1 text-base sm:text-xl">{site.payment[0]?.share ?? 0}% upfront</dd></div>
          </dl>
        </div>

        {picks.length > 1 && <div data-cards className="relative hidden h-[480px] lg:block">
          <CardSwap width={400} height={460} cardDistance={46} verticalDistance={56} delay={4200} pauseOnHover skewAmount={4} theme="dark" cardRadius={28}
            onCardClick={i => { const p = picks[i]; if (p) window.location.hash = categoryHref(p.category.id); }}>
            {picks.map(({ service: p }) => (
              <Card key={p.id} className={p.tier === 'diamond' ? 'on-white' : ''} style={{ background: TIER_TINT[p.tier ?? 'bronze'], color: 'var(--color-snow)' }}>
                <div className="flex h-full flex-col p-7">
                  <div className="flex items-center justify-between">
                    {p.timeline ? <span className="chip bg-current/10">{p.timeline}</span> : <span />}
                    {p.badge && <span className="chip bg-snow text-night">{p.badge}</span>}
                  </div>
                  <p className={`display mt-auto ${p.name.length > 12 ? 'text-3xl' : 'text-5xl'}`}>{fullName(p).replace(/ package$/, '')}</p>
                  <p className="figure mt-3 flex items-center gap-3 text-3xl">{money(lo(priceOf(p)))}<EstimateTag /></p>
                  <ul className="mt-5 space-y-1.5 text-[15px] opacity-90">
                    {p.includes?.slice(0, 4).map(i => <li key={i} className="flex gap-2"><Tick />{i}</li>)}
                  </ul>
                </div>
              </Card>
            ))}
          </CardSwap>
        </div>}
      </div>
    </section>
  );
}

export const Tick = () => (
  <svg viewBox="0 0 20 20" className="mt-[3px] size-4 shrink-0 text-sky" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden><path d="M4.5 10.5l3.5 3.5 7.5-8" /></svg>
);
