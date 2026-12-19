import { useRef } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import SplitText from '../../components/reactbits/SplitText';
import { CONTACT } from '../../data/contact';
import { prefersReducedMotion } from '../../lib/motion';

/**
 * The one orchestrated moment: the blue plate prints letter by letter,
 * then the pink plate slides in and lands slightly off register, like a riso pass.
 */
export default function Hero() {
  const pink = useRef<HTMLDivElement>(null);
  const meta = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    if (prefersReducedMotion()) return;
    gsap.timeline({ delay: 0.55 })
      .fromTo(pink.current, { x: -120, opacity: 0 }, { x: 5, y: 4, opacity: 1, duration: 0.9, ease: 'expo.out' })
      .fromTo(meta.current, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' }, '-=0.5');
  });

  const title = 'Rate card';
  const titleCls = 'font-display font-bold leading-[0.82] tracking-[-0.01em] text-[clamp(5.5rem,24vw,21rem)]';

  return (
    <section className="pt-6 sm:pt-10">
      <div className="relative select-none" aria-label={title} role="heading" aria-level={1}>
        <SplitText
          text={title}
          tag="span"
          trigger="load"
          splitType="chars"
          effect="rise"
          mask
          delay={45}
          duration={0.9}
          textAlign="left"
          className={`${titleCls} block text-ink`}
        />
        <div ref={pink} aria-hidden className="overprint absolute inset-0 pointer-events-none" style={{ transform: 'translate(5px, 4px)' }}>
          <SplitText text={title} tag="span" trigger="load" splitType="chars" effect="rise" mask delay={45} duration={0.9} textAlign="left" className={`${titleCls} block`} />
        </div>
      </div>

      <div ref={meta} className="mt-8 grid gap-6 sm:grid-cols-[minmax(0,34rem)_1fr] sm:items-end">
        <p className="text-lg text-ink-soft max-w-[34rem]">
          Design and development prices from XENODESIGNS. Pick what you need, watch the total add up,
          then send us the invoice on WhatsApp. Prices are in naira; dollars are a guide.
        </p>
        <ul className="flex flex-wrap gap-x-5 gap-y-1 sm:justify-end font-medium">
          <li><a className="underline decoration-ink-faint underline-offset-4 hover:decoration-pink" href={CONTACT.portfolio} target="_blank" rel="noreferrer">See the work</a></li>
          <li><a className="underline decoration-ink-faint underline-offset-4 hover:decoration-pink" href={CONTACT.whatsappLink} target="_blank" rel="noreferrer">WhatsApp</a></li>
          <li><a className="underline decoration-ink-faint underline-offset-4 hover:decoration-pink" href={CONTACT.instagramLink} target="_blank" rel="noreferrer">Instagram</a></li>
        </ul>
      </div>
    </section>
  );
}
