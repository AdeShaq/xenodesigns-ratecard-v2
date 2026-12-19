import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { prefersReducedMotion } from '../../lib/motion';

/** A number that tweens to its new value, so a change in total reads as a change. */
export default function CountFigure({ value, format, className }: { value: number; format: (n: number) => string; className?: string }) {
  const el = useRef<HTMLSpanElement>(null);
  const shown = useRef({ v: value });

  useEffect(() => {
    const node = el.current!;
    if (prefersReducedMotion()) {
      shown.current.v = value;
      node.textContent = format(value);
      return;
    }
    const t = gsap.to(shown.current, {
      v: value,
      duration: 0.6,
      ease: 'power3.out',
      onUpdate: () => { node.textContent = format(shown.current.v); },
    });
    return () => { t.kill(); };
  }, [value, format]);

  return <span ref={el} className={className}>{format(shown.current.v)}</span>;
}
