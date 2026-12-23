import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import Counter from '../../components/reactbits/Counter';
import GlassSurface from '../../components/reactbits/GlassSurface';
import { SYMBOL } from '../../lib/money';
import { prefersReducedMotion } from '../../lib/motion';
import { useStore } from '../../lib/store';

/** Glass bar with a rolling total. Slides up once something is in the order; goes straight to the invoice. */
export default function OrderDock({ onOpen, onInvoice }: { onOpen: () => void; onInvoice: () => void }) {
  const { totals, quoteMode, currency } = useStore();
  const n = totals.itemCount;
  // A small bump each time the order grows, so adding something is felt.
  const cta = useRef<HTMLButtonElement>(null);
  const before = useRef(n);
  useEffect(() => {
    if (n > before.current && !prefersReducedMotion()) gsap.fromTo(cta.current, { scale: 1.14 }, { scale: 1, duration: 0.7, ease: 'elastic.out(1, 0.45)', clearProps: 'transform' });
    before.current = n;
  }, [n]);
  return (
    <div inert={n === 0} className={`fixed inset-x-0 bottom-0 z-40 flex justify-center px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] transition-transform duration-500 ease-[cubic-bezier(.2,.8,.2,1)] ${n ? 'translate-y-0' : 'translate-y-[140%]'}`}>
      <GlassSurface width="min(100%, 560px)" height={72} borderRadius={36} backgroundOpacity={0.55} refraction={false} distortionScale={0} blur={16}>
        <div className="flex w-full items-center justify-between gap-3 pl-6 pr-2">
          <button onClick={onOpen} className="min-w-0 text-left leading-tight" aria-label={`Review order, ${n} items`}>
            <span className="block truncate text-xs text-mist underline underline-offset-2">{n} item{n === 1 ? '' : 's'}{totals.pendingCount ? `, ${totals.pendingCount} to discuss` : quoteMode ? '' : ', estimated total'}</span>
            <span className="figure flex items-baseline text-2xl">
              {SYMBOL[currency]}<Counter value={totals.total} fontSize={24} fontWeight={700} textColor="var(--color-snow)" padding={0} gap={0} format={{ useGrouping: true }} locale="en-US" />
            </span>
          </button>
          <button ref={cta} onClick={onInvoice} className="btn btn-accent shrink-0 py-3">Get invoice</button>
        </div>
      </GlassSurface>
    </div>
  );
}
