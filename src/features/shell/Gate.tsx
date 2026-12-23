import { useRef, useState } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import CurrencySwitch from '../../components/ui/CurrencySwitch';
import { lo } from '../../lib/money';
import { prefersReducedMotion } from '../../lib/motion';
import { trackHref, trackOf } from '../../lib/routes';
import { useStore } from '../../lib/store';
import type { Track } from '../../lib/types';

const DOORS: { track: Track; hinge: string; ajar: string; face: string; swing: number }[] = [
  { track: 'design', hinge: 'origin-left', ajar: 'group-hover:[transform:rotateY(-16deg)] group-focus-visible:[transform:rotateY(-16deg)]', face: 'on-white bg-[linear-gradient(165deg,#ffffff,#dfe6f5)]', swing: -108 },
  { track: 'dev', hinge: 'origin-right', ajar: 'group-hover:[transform:rotateY(16deg)] group-focus-visible:[transform:rotateY(16deg)]', face: 'bg-[linear-gradient(195deg,#2c2c2c,#141414)]', swing: 108 },
];

/** First question on arrival. The chosen door swings open and its light carries the visitor to that page. */
export default function Gate({ onEnter, onGone }: { onEnter: (href: string) => void; onGone: () => void }) {
  const { catalog, site, money, priceOf } = useStore();
  const root = useRef<HTMLDivElement>(null);
  const light = useRef<HTMLDivElement>(null);
  const [leaving, setLeaving] = useState(false);

  useGSAP(() => {
    if (prefersReducedMotion()) return;
    gsap.timeline({ defaults: { ease: 'expo.out' } })
      .from('[data-gate-line]', { yPercent: 110, duration: 0.9 })
      .from('[data-gate-fade]', { opacity: 0, y: 14, duration: 0.6, stagger: 0.08 }, '-=0.6')
      .from('[data-doorway]', { y: 90, opacity: 0, duration: 1, stagger: 0.12, clearProps: 'transform,opacity' }, '-=0.6');
  }, { scope: root });

  const leave = (href: string, doorway?: HTMLElement, swing = 0) => {
    if (leaving) return;
    setLeaving(true);
    if (prefersReducedMotion()) { onEnter(href); onGone(); return; }
    const el = root.current!;
    const tl = gsap.timeline({ onComplete: onGone });
    if (!doorway) {
      tl.call(() => onEnter(href)).to(el, { opacity: 0, duration: 0.6, ease: 'power2.inOut' }, 0.05);
      return;
    }
    const r = doorway.getBoundingClientRect();
    const others = [...el.querySelectorAll('[data-doorway],[data-gate-text]')].filter(n => n !== doorway);
    const from = `inset(${r.top}px ${window.innerWidth - r.right}px ${window.innerHeight - r.bottom}px ${r.left}px round 28px)`;
    gsap.set(light.current, { clipPath: from });
    tl.to(others, { opacity: 0, duration: 0.45, ease: 'power2.out' }, 0)
      .to(doorway.querySelector('[data-door]'), { rotateY: swing, duration: 0.95, ease: 'power3.inOut' }, 0)
      .set(light.current, { visibility: 'visible' }, 0.62)
      .to(light.current, { clipPath: 'inset(0px 0px 0px 0px round 0px)', duration: 0.75, ease: 'power3.inOut' }, 0.62)
      .call(() => onEnter(href), undefined, 1.37)
      .to(el, { opacity: 0, duration: 0.75, ease: 'power2.inOut' }, 1.5);
  };

  return (
    <div ref={root} className={`fixed inset-0 z-[70] flex flex-col overflow-y-auto bg-night ${leaving ? 'pointer-events-none' : ''}`} data-lenis-prevent>
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-5 pb-5 pt-6 sm:px-8 sm:pb-8 sm:pt-10">
        <div data-gate-text className="text-center">
          <p className="display text-sm">XENODESIGNS</p>
          <div className="mt-4 overflow-hidden sm:mt-6"><h1 data-gate-line className="display pb-1 text-[clamp(1.85rem,5vw,3.75rem)]">{site.gate.heading}</h1></div>
          <p data-gate-fade className="mx-auto mt-2 max-w-md text-mist sm:text-lg">{site.gate.intro}</p>
        </div>

        <div className="mt-6 grid min-h-[440px] flex-1 grid-rows-2 gap-4 sm:mt-9 md:max-h-[560px] md:grid-cols-2 md:grid-rows-1 md:gap-8">
          {DOORS.map(d => {
            const inside = catalog.filter(c => trackOf(c) === d.track);
            const prices = inside.flatMap(c => c.services.map(s => lo(priceOf(s)))).filter(n => n > 0);
            const t = site.tracks[d.track];
            return (
              <button key={d.track} data-doorway disabled={leaving} onClick={e => leave(trackHref(d.track), e.currentTarget, d.swing)}
                className="group relative rounded-[28px] text-left [perspective:1500px] focus-visible:outline-offset-8">
                {/* What shows through the gap as the door opens. */}
                <span aria-hidden className="absolute inset-0 rounded-[28px] bg-[radial-gradient(circle_at_50%_45%,#ffffff_0%,#7fb8ff_30%,#1e3fd8_80%)] opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100 group-disabled:opacity-100" />
                <span data-door className={`absolute inset-0 flex flex-col rounded-[28px] border border-line p-6 transition-transform duration-500 ease-out [backface-visibility:hidden] sm:p-9 ${d.hinge} ${leaving ? '!transition-none' : d.ajar} ${d.face}`}>
                  <span className="display text-[clamp(1.9rem,4.4vw,3.5rem)]">{t.name}</span>
                  <span className="mt-2 max-w-sm text-mist sm:mt-3 sm:text-lg">{t.door}</span>
                  <span className="mt-4 hidden flex-wrap gap-2 md:flex">{inside.map(c => <span key={c.id} className="chip bg-current/8">{c.title}</span>)}</span>
                  <span className="mt-auto flex items-end justify-between gap-4">
                    {prices.length > 0 ? <span className="text-sm text-mist">Estimates from<span className="figure block text-lg text-snow sm:text-2xl">{money(Math.min(...prices))}</span></span> : <span />}
                    <span className="btn btn-accent px-5 py-2.5">Open</span>
                  </span>
                  <span aria-hidden className={`absolute top-1/2 hidden h-16 w-1.5 -translate-y-1/2 rounded-full bg-current/25 md:block ${d.track === 'design' ? 'right-3' : 'left-3'}`} />
                </span>
              </button>
            );
          })}
        </div>
        <div data-gate-text className="mt-5 flex flex-wrap items-center justify-center gap-x-6 gap-y-2"><CurrencySwitch />
        <button onClick={() => leave('#/')} className="px-4 py-2 text-mist underline underline-offset-4 hover:text-snow">{site.gate.skip}</button></div>
      </div>
      <div ref={light} aria-hidden className="pointer-events-none invisible fixed inset-0 bg-[radial-gradient(circle_at_50%_45%,#ffffff_0%,#7fb8ff_35%,#1e3fd8_90%)]" />
    </div>
  );
}
