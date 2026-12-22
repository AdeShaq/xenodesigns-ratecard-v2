import { forwardRef, useImperativeHandle, useRef } from 'react';
import { gsap } from 'gsap';

export interface CurtainHandle {
  /** Covers the page, swaps it behind the cover, then lifts. */
  play: (title: string, swap: () => void) => void;
}

const Curtain = forwardRef<CurtainHandle>((_, ref) => {
  const sheet = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLParagraphElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);

  useImperativeHandle(ref, () => ({
    play(title, swap) {
      tl.current?.kill();
      label.current!.textContent = title;
      tl.current = gsap.timeline()
        .set(sheet.current, { visibility: 'visible' })
        .to(sheet.current, { yPercent: 0, startAt: { yPercent: 100 }, duration: 0.45, ease: 'power3.inOut' })
        .fromTo(label.current, { yPercent: 110 }, { yPercent: 0, duration: 0.4, ease: 'expo.out' }, 0.22)
        .call(swap)
        .to(label.current, { yPercent: -110, duration: 0.3, ease: 'power2.in' }, '+=0.16')
        .to(sheet.current, { yPercent: -100, duration: 0.55, ease: 'power3.inOut' }, '-=0.1')
        .set(sheet.current, { visibility: 'hidden' });
    },
  }));

  return (
    <div ref={sheet} aria-hidden className="pointer-events-none invisible fixed inset-0 z-[60] grid place-items-center bg-accent text-white">
      <div className="overflow-hidden px-6"><p ref={label} className="display text-center text-[clamp(2rem,6vw,5rem)] leading-[1.1]" /></div>
    </div>
  );
});
Curtain.displayName = 'Curtain';
export default Curtain;
