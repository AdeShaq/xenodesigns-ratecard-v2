import { useRef, type ReactNode } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { prefersReducedMotion } from '../../lib/motion';

export default function PageHeader({ title, intro, back, children }: { title: string; intro: string; back?: { href: string; label: string }; children?: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    if (prefersReducedMotion()) return;
    gsap.timeline({ defaults: { ease: 'expo.out' }, delay: 0.3 })
      .from('[data-line]', { yPercent: 108, duration: 1 })
      .from('[data-fade]', { opacity: 0, y: 16, duration: 0.7, stagger: 0.08 }, '-=0.7');
  }, { scope: root });
  return (
    <header ref={root} className="mx-auto max-w-7xl px-5 pt-28 sm:px-8 sm:pt-36">
      {back && <a data-fade href={back.href} className="mb-4 inline-block text-mist underline underline-offset-4 hover:text-snow">Back to {back.label}</a>}
      <div className="overflow-hidden"><h1 data-line tabIndex={-1} className="display max-w-4xl pb-1.5 text-[clamp(2.4rem,6.4vw,5rem)] outline-none">{title}</h1></div>
      <p data-fade className="mt-4 max-w-2xl text-lg text-mist">{intro}</p>
      {children && <div data-fade className="mt-7">{children}</div>}
    </header>
  );
}
