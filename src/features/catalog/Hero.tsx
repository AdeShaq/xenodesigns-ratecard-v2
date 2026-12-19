import { useRef } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import CardSwap, { Card } from '../../components/reactbits/CardSwap';
import Grainient from '../../components/reactbits/Grainient';
import { lo, ngn } from '../../lib/money';
import { prefersReducedMotion } from '../../lib/motion';
import { scrollToId } from '../../lib/smooth';
import { useStore } from '../../lib/store';

const TIER_TINT: Record<string, string> = {
  bronze: 'linear-gradient(160deg, #3a2a5c 0%, #1b2558 100%)',
  silver: 'linear-gradient(160deg, #2f4ba0 0%, #1b2558 100%)',
  gold: 'linear-gradient(160deg, #ff4fa3 0%, #6b2a8f 100%)',
  diamond: 'linear-gradient(160deg, #8ea2ff 0%, #3b2a8f 100%)',
};

export default function Hero() {
  const { catalog } = useStore();
  const packages = catalog.find(c => c.layout === 'stack')?.services.filter(s => s.tier) ?? [];
  const root = useRef<HTMLElement>(null);

  // One load sequence: headline lines rise out of a mask, then copy and buttons follow.
  useGSAP(() => {
    if (prefersReducedMotion()) return;
    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    tl.from('[data-line] > span', { yPercent: 110, duration: 1.1, stagger: 0.09, delay: 0.15 })
      .from('[data-fade]', { opacity: 0, y: 18, duration: 0.8, stagger: 0.08 }, '-=0.7')
      .from('[data-cards]', { opacity: 0, x: 60, duration: 1.2 }, '-=0.9');
  }, { scope: root });

  return (
    <section ref={root} className="relative isolate min-h-[100svh] overflow-hidden">
      <div className="absolute inset-0 -z-10">
        <Grainient colors={['#0a0f2c', '#1b2558', '#2f4ba0', '#ff4fa3', '#0a0f2c']} angle={135} speed={0.25} grainAmount={0.09} softness={0.8} saturation={1.05} />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-night/30 to-night" />
      </div>

      <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 pt-32 pb-20 sm:px-8 lg:min-h-[100svh] lg:grid-cols-[1.1fr_1fr] lg:pt-24">
        <div>
          <p data-fade className="chip bg-white/10 text-mist">
            <span className="size-1.5 rounded-full bg-pink" /> Every price listed. No "DM for price".
          </p>
          <h1 className="display mt-6 text-[clamp(2.5rem,5.4vw,5rem)]">
            {['Look like the', 'brand you are', 'becoming.'].map(l => (
              <span key={l} data-line className="block overflow-hidden pb-[0.08em]"><span className="block">{l}</span></span>
            ))}
          </h1>
          <p data-fade className="mt-6 max-w-xl text-lg text-mist">
            Logos, full identities, clothing designs and websites from XENODESIGNS. Every price is right here.
            Build your order, see the total, and get your invoice in under a minute.
          </p>
          <div data-fade className="mt-8 flex flex-wrap gap-3">
            <button className="btn btn-pink" onClick={() => scrollToId('brand')}>See brand packages</button>
            <button className="btn btn-ghost" onClick={() => scrollToId('services')}>Browse all services</button>
          </div>
          <dl data-fade className="mt-12 grid max-w-lg grid-cols-3 gap-6 border-t border-line pt-6 text-sm">
            <div><dt className="text-mist">Packages from</dt><dd className="figure mt-1 text-xl">{ngn(lo(packages[0]?.priceNGN ?? 0))}</dd></div>
            <div><dt className="text-mist">Delivered in</dt><dd className="figure mt-1 text-xl">3–14 days</dd></div>
            <div><dt className="text-mist">To start</dt><dd className="figure mt-1 text-xl">60% upfront</dd></div>
          </dl>
        </div>

        <div data-cards className="relative hidden h-[480px] lg:block">
          <CardSwap width={400} height={460} cardDistance={46} verticalDistance={56} delay={4200} pauseOnHover skewAmount={4} theme="dark" cardRadius={28}
            onCardClick={() => scrollToId('brand')}>
            {packages.map(p => (
              <Card key={p.id} style={{ background: TIER_TINT[p.tier!], color: '#eef0ff' }}>
                <div className="flex h-full flex-col p-7">
                  <div className="flex items-center justify-between">
                    <span className="chip bg-white/15">{p.timeline}</span>
                    {p.badge && <span className="chip bg-snow text-night">{p.badge}</span>}
                  </div>
                  <p className="display mt-auto text-5xl">{p.name}</p>
                  <p className="figure mt-2 text-3xl">{ngn(lo(p.priceNGN))}</p>
                  <ul className="mt-5 space-y-1.5 text-[15px] text-snow/85">
                    {p.includes?.slice(0, 4).map(i => <li key={i} className="flex gap-2"><Tick />{i}</li>)}
                  </ul>
                </div>
              </Card>
            ))}
          </CardSwap>
        </div>
      </div>
    </section>
  );
}

export const Tick = () => (
  <svg viewBox="0 0 20 20" className="mt-[3px] size-4 shrink-0 text-pink" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden><path d="M4.5 10.5l3.5 3.5 7.5-8" /></svg>
);
