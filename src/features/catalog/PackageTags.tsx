import SpotlightCard from '../../components/reactbits/SpotlightCard';
import AnimatedContent from '../../components/reactbits/AnimatedContent';
import Stepper from '../../components/ui/Stepper';
import { lo, ngn, usd } from '../../lib/money';
import { useStore } from '../../lib/store';
import type { Service } from '../../lib/types';
import { splitContents } from './ServiceRow';

/** Bundled brand packages, presented as garment hang-tags (cheapest first, so they read as a ladder). */
export default function PackageTags({ services }: { services: Service[] }) {
  const { lineFor, dispatch } = useStore();
  const ordered = [...services].sort((a, b) => lo(a.priceNGN) - lo(b.priceNGN));

  return (
    <AnimatedContent className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4 pb-8" distance={40} stagger={0.08} duration={0.7} ease="power3.out" threshold={0.15}>
      {ordered.map(s => {
        const qty = lineFor(s.id)?.quantity ?? 0;
        const items = splitContents(s.shortDescription);
        const list = items.filter(i => !i.footnote);
        const foot = items.find(i => i.footnote);
        return (
          <SpotlightCard
            key={s.id}
            theme="light"
            spotlightColor="#FF4FA3"
            intensity={0.5}
            className={`!rounded-none relative flex flex-col p-5 pt-9 [clip-path:polygon(18px_0,calc(100%_-_18px)_0,100%_18px,100%_100%,0_100%,0_18px)] transition-colors`}
            style={{
              '--spotlight-card-surface': qty ? '#fde3f0' : 'var(--color-sheet)',
              '--spotlight-card-border': 'var(--color-ink-faint)',
              '--spotlight-card-shadow': 'none',
            } as React.CSSProperties}
          >
            <span aria-hidden className="absolute left-1/2 top-3 size-3 -translate-x-1/2 rounded-none-full bg-paper shadow-[inset_0_0_0_1.5px_var(--color-ink-faint)]" />
            <h3 className="font-display text-4xl font-bold">{s.description.replace(/ Package$/i, '')}</h3>
            <p className="figure mt-3 text-3xl leading-none">{ngn(lo(s.priceNGN))}</p>
            <p className="text-sm text-ink-soft">{usd(lo(s.priceUSD))}</p>
            <ul className="mt-5 space-y-1.5 text-[15px] flex-1">
              {list.map(i => (
                <li key={i.text} className="flex gap-2"><span aria-hidden className="mt-[0.6em] h-px w-2.5 shrink-0 bg-ink" />{i.text}</li>
              ))}
            </ul>
            {foot && <p className="mt-4 text-sm text-ink-soft">{foot.text}</p>}
            <div className="mt-5">
              <Stepper value={qty} label={s.description} onChange={n => dispatch({ type: 'qty', serviceId: s.id, quantity: n })} />
            </div>
          </SpotlightCard>
        );
      })}
    </AnimatedContent>
  );
}
