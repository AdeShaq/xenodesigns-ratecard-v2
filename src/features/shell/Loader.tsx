import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { prefersReducedMotion } from '../../lib/motion';

/**
 * Fills the wordmark while the fonts and the live prices load. It tracks real readiness:
 * it holds near the end until everything is in, and gives up waiting after a few seconds.
 */
export default function Loader({ ready, quick, onDone }: { ready: boolean; quick: boolean; onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const fill = useRef<HTMLSpanElement>(null);
  const count = useRef<HTMLSpanElement>(null);
  const progress = useRef({ v: 0 });
  const [fonts, setFonts] = useState(false);
  const [waited, setWaited] = useState(false);
  const done = useRef(onDone);
  done.current = onDone;

  const show = () => {
    const v = progress.current.v;
    if (fill.current) fill.current.style.clipPath = `inset(0 ${100 - v}% 0 0)`;
    if (count.current) count.current.textContent = `${Math.round(v)}%`;
  };

  useEffect(() => {
    document.fonts.ready.then(() => setFonts(true), () => setFonts(true));
    const cap = setTimeout(() => setWaited(true), 3000);
    const t = gsap.to(progress.current, { v: 88, duration: quick ? 0.4 : 1.1, ease: 'power2.out', onUpdate: show });
    return () => { clearTimeout(cap); t.kill(); };
  }, [quick]);

  const go = (ready && fonts) || waited;
  useEffect(() => {
    if (!go) return;
    const still = prefersReducedMotion();
    const tl = gsap.timeline({ onComplete: () => done.current() });
    tl.to(progress.current, { v: 100, duration: quick ? 0.25 : 0.5, ease: 'power2.inOut', onUpdate: show, delay: quick ? 0.1 : 0.4, overwrite: true });
    if (still) tl.to(root.current, { opacity: 0, duration: 0.2 });
    else tl.to('[data-loader-mark]', { yPercent: -115, duration: 0.55, ease: 'power3.in' }, '+=0.1')
      .to(root.current, { opacity: 0, duration: 0.35 }, '-=0.12');
    return () => { tl.kill(); };
  }, [go, quick]);

  return (
    <div ref={root} className="fixed inset-0 z-[80] grid place-items-center bg-night px-6" role="status" aria-label="Loading XENODESIGNS">
      <div className="w-full max-w-5xl" aria-hidden>
        <div className="overflow-hidden">
          <div data-loader-mark className="display relative w-full whitespace-nowrap text-center text-[clamp(1.5rem,8vw,6.2rem)] leading-[1.1]">
            <span className="text-white/12">XENODESIGNS</span>
            <span ref={fill} className="absolute inset-0 bg-gradient-to-r from-snow via-snow to-sky bg-clip-text text-transparent" style={{ clipPath: 'inset(0 100% 0 0)' }}>XENODESIGNS</span>
          </div>
        </div>
        <p className="figure mt-3 text-center text-mist"><span ref={count}>0%</span></p>
      </div>
    </div>
  );
}
