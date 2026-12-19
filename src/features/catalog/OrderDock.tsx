import Counter from '../../components/reactbits/Counter';
import GlassSurface from '../../components/reactbits/GlassSurface';
import { useStore } from '../../lib/store';

/** Always-there glass dock with a rolling total. Slides up once something is in the order. */
export default function OrderDock({ onOpen }: { onOpen: () => void }) {
  const { totals } = useStore();
  const n = totals.itemCount;
  return (
    <div className={`fixed inset-x-0 bottom-0 z-40 flex justify-center px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] transition-transform duration-500 ease-[cubic-bezier(.2,.8,.2,1)] ${n ? 'translate-y-0' : 'translate-y-[140%]'}`}>
      <GlassSurface width="min(100%, 560px)" height={72} borderRadius={36} backgroundOpacity={0.45} refraction={false} distortionScale={0} blur={16}>
        <button onClick={onOpen} className="flex w-full items-center justify-between gap-4 pl-6 pr-2" aria-label={`Review order, ${n} items`}>
          <span className="text-left leading-tight">
            <span className="block text-xs text-mist">{n} item{n === 1 ? '' : 's'}{totals.pendingCount ? `, ${totals.pendingCount} to discuss` : ''}</span>
            <span className="figure flex items-baseline text-2xl">
              ₦<Counter value={totals.ngn} fontSize={24} fontWeight={700} textColor="var(--color-snow)" padding={0} gap={0} format={{ useGrouping: true }} locale="en-NG" />
            </span>
          </span>
          <span className="btn btn-pink py-3">Review order</span>
        </button>
      </GlassSurface>
    </div>
  );
}
