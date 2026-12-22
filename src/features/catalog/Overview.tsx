import { useMemo } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import { BrushIcon, PaintBoardIcon, TShirtIcon, WebDesign01Icon, Rocket01Icon, Invoice03Icon, Folder01Icon } from '@hugeicons/core-free-icons';
import MagicBento, { type MagicBentoItem } from '../../components/reactbits/MagicBento';
import { lo, ngn } from '../../lib/money';
import { scrollToId } from '../../lib/smooth';
import { useStore } from '../../lib/store';

const icon = (i: typeof BrushIcon) => <HugeiconsIcon icon={i} size={22} strokeWidth={1.6} />;

/** Layout, icon and destination of each tile; the words come from the editable site content. */
const TILES: (Omit<MagicBentoItem, 'target'> & { goTo: string })[] = [
  { icon: icon(BrushIcon), colSpan: 2, rowSpan: 2, goTo: 'brand', visual: <Ladder /> },
  { icon: icon(PaintBoardIcon), goTo: 'graphics' },
  { icon: icon(TShirtIcon), goTo: 'clothing' },
  { icon: icon(WebDesign01Icon), colSpan: 2, goTo: 'web' },
  { icon: icon(Rocket01Icon), goTo: 'faq' },
  { icon: icon(Invoice03Icon), goTo: 'faq' },
  { icon: icon(Folder01Icon), colSpan: 2, goTo: 'faq' },
];

/** Mini price ladder shown inside the big branding tile. */
function Ladder() {
  const { catalog } = useStore();
  const tiers = (catalog.find(c => c.layout === 'stack')?.services.filter(s => s.tier) ?? []).sort((a, b) => lo(a.priceNGN) - lo(b.priceNGN));
  return (
    <div className="flex h-full items-end gap-3 px-1 pb-2">
      {tiers.map((t, i) => (
        <div key={t.id} className="flex flex-1 flex-col justify-end">
          <p className="text-sm font-semibold">{t.name}</p>
          <p className="figure text-xs text-mist">{ngn(lo(t.priceNGN))}</p>
          <div className="mt-2 rounded-xl" style={{ height: `${36 + i * 30}px`, background: i === 2 ? 'linear-gradient(180deg,#3d74f5,#1e3fd8)' : 'linear-gradient(180deg,#4a5468,#2a303c)' }} />
        </div>
      ))}
    </div>
  );
}

export default function Overview() {
  const { overview } = useStore().site;
  const items = useMemo(() => TILES.map(({ goTo: _, ...tile }, i) => {
    const t = overview.tiles[i];
    return { ...tile, label: t?.label, title: t?.title, description: t?.text };
  }), [overview]);
  return (
    <section id="services" className="mx-auto max-w-7xl px-5 sm:px-8 pt-24 pb-8 scroll-mt-24">
      <h2 className="display max-w-3xl text-[clamp(2.25rem,5vw,4rem)]">{overview.heading}</h2>
      <p className="mt-4 max-w-xl text-lg text-mist">{overview.intro}</p>
      <MagicBento
        className="mt-10"
        items={items}
        columns={4}
        rowHeight={190}
        gap={14}
        radius={24}
        theme="dark"
        glowColor="61, 116, 245"
        enableSpotlight
        enableBorderGlow
        enableTilt={false}
        enableMagnetism
        clickEffect
        textAutoHide={false}
        onItemClick={(_, i) => scrollToId(TILES[i].goTo)}
      />
    </section>
  );
}
