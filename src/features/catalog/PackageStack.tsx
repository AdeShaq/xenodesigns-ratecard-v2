import BorderGlow from '../../components/reactbits/BorderGlow';
import ScrollStack, { ScrollStackItem } from '../../components/reactbits/ScrollStack';
import Stepper from '../../components/ui/Stepper';
import { lo, ngn, priceLabel, usd } from '../../lib/money';
import { useStore } from '../../lib/store';
import type { Service } from '../../lib/types';
import { Tick } from './Hero';

const TIER_BG: Record<string, string> = {
  bronze: 'radial-gradient(120% 120% at 100% 0%, #3a3a3a 0%, #171717 55%)',
  silver: 'radial-gradient(120% 120% at 100% 0%, #5b6880 0%, #232833 60%)',
  gold: 'radial-gradient(120% 120% at 100% 0%, #3d74f5 0%, #1e3fd8 60%)',
  diamond: 'radial-gradient(120% 120% at 100% 0%, #dbe5fb 0%, #f5f5f5 60%)',
};

export function PackageCard({ s, index, total }: { s: Service; index: number; total: number }) {
  const { lineFor, dispatch, toUSD } = useStore();
  const qty = lineFor(s.id)?.quantity ?? 0;
  const price = lo(s.priceNGN);

  const body = (
    <div className={`${s.tier === 'diamond' ? 'on-white' : ''} ${s.tier === 'gold' ? '[--color-mist:#dbe6ff]' : ''} grid h-full gap-8 p-6 sm:p-10 @4xl:min-h-[540px] @4xl:grid-cols-[1.1fr_1fr]`} style={{ background: TIER_BG[s.tier ?? 'bronze'], borderRadius: 32 }}>
      <div className="flex flex-col">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          {total > 1 && <span className="chip bg-current/10 text-mist">{index + 1} of {total}</span>}
          {s.timeline && <span className="chip bg-current/10">Ready in {s.timeline}</span>}
          {s.badge && <span className="chip bg-white text-black font-semibold">{s.badge}</span>}
        </div>
        <h3 className="display mt-6 break-words text-[clamp(2.5rem,7vw,5.5rem)]">{s.name}</h3>
        <p className="mt-4 max-w-md text-lg text-snow/90">{s.pitch}</p>
        {s.bestFor && <p className="mt-4 max-w-md text-mist"><span className="text-snow">Best for:</span> {s.bestFor}</p>}
        <div className="mt-auto pt-8 flex flex-wrap items-end gap-x-6 gap-y-4">
          <div>
            <p className="figure text-[clamp(1.75rem,4.5vw,3rem)] leading-none">{priceLabel(s.priceNGN, ngn).replace('–', ' – ')}</p>
            <p className="mt-1 text-sm text-mist">about {usd(Math.round(toUSD(price)))}{s.unit ? ` ${s.unit}` : ', one-off'}</p>
          </div>
          <Stepper big inverse={s.tier === 'gold'} value={qty} label={`${s.name} package`} onChange={n => dispatch({ type: 'qty', serviceId: s.id, quantity: n })} />
        </div>
      </div>
      <div className="rounded-3xl bg-night/40 p-6 sm:p-8 backdrop-blur-sm border border-line">
        <p className="text-sm text-mist">What you get</p>
        <ul className="mt-4 space-y-3 text-[17px]">
          {s.includes?.map(i => <li key={i} className="flex gap-3"><Tick />{i}</li>)}
        </ul>
      </div>
    </div>
  );

  // Sized by its own width, not the screen's, so the admin preview lays out properly too.
  return <div className="@container h-full">{s.badge ? (
    <BorderGlow borderRadius={32} glowColor="221 90 65" colors={['#7fb8ff', '#3d74f5', '#ffffff']} backgroundColor="#1e3fd8" glowIntensity={1} animated className="h-full">
      {body}
    </BorderGlow>
  ) : body}</div>;
}

/** Packages pin and stack as you scroll, so each one gets the whole screen to make its case. */
export default function PackageStack({ services }: { services: Service[] }) {
  return (
    <ScrollStack useWindowScroll smoothScroll={false} itemDistance={80} itemStackDistance={28} stackPosition="14%" baseScale={0.88} itemScale={0.03} dimAmount={0.35} holdDistance={120}>
      {services.map((s, i) => (
        <ScrollStackItem key={s.id} itemClassName="!p-0 !h-auto !bg-transparent !rounded-[32px] shadow-[0_40px_80px_-30px_rgba(0,0,0,0.7)]">
          <PackageCard s={s} index={i} total={services.length} />
        </ScrollStackItem>
      ))}
    </ScrollStack>
  );
}
