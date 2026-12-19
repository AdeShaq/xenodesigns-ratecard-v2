import { HugeiconsIcon } from '@hugeicons/react';
import { BrushIcon, PaintBoardIcon, TShirtIcon, WebDesign01Icon, Rocket01Icon, Invoice03Icon, Folder01Icon } from '@hugeicons/core-free-icons';
import MagicBento, { type MagicBentoItem } from '../../components/reactbits/MagicBento';
import { lo, ngn } from '../../lib/money';
import { scrollToId } from '../../lib/smooth';
import { useStore } from '../../lib/store';

const icon = (i: typeof BrushIcon) => <HugeiconsIcon icon={i} size={22} strokeWidth={1.6} />;

const ITEMS: (MagicBentoItem & { target: string })[] = [
  { label: 'Brand identity', title: 'Four packages, one clear upgrade path', description: 'From a first logo to a full identity with motion. Start small and grow into it.', icon: icon(BrushIcon), colSpan: 2, rowSpan: 2, target: 'brand', visual: <Ladder /> },
  { label: 'Graphics', title: 'Flyers, carousels, monthly kits', description: 'Keep your page active without hiring in-house.', icon: icon(PaintBoardIcon), target: 'graphics' },
  { label: 'Clothing', title: 'Mockups to tech packs', description: 'Show it, sell it, then manufacture it.', icon: icon(TShirtIcon), target: 'clothing' },
  { label: 'Websites', title: 'One page to full platforms', description: 'Fast sites that turn visitors into enquiries.', icon: icon(WebDesign01Icon), colSpan: 2, target: 'web' },
  { label: 'Fast starts', title: 'Work begins on deposit', description: '60% to start, 40% on delivery. No retainers.', icon: icon(Rocket01Icon), target: 'faq' },
  { label: 'Clear quotes', title: 'Invoice in one tap', description: 'PDF, image or straight to WhatsApp.', icon: icon(Invoice03Icon), target: 'faq' },
  { label: 'Your files', title: 'Every format, handed over', description: 'PNG and SVG for screens, PDF for print, source files where the package includes them.', icon: icon(Folder01Icon), colSpan: 2, target: 'faq' },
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
          <div className="mt-2 rounded-xl" style={{ height: `${36 + i * 30}px`, background: i === 2 ? 'linear-gradient(180deg,#ff4fa3,#6b2a8f)' : 'linear-gradient(180deg,#2f4ba0,#1b2558)' }} />
        </div>
      ))}
    </div>
  );
}

export default function Overview() {
  return (
    <section id="services" className="mx-auto max-w-7xl px-5 sm:px-8 pt-24 pb-8 scroll-mt-24">
      <h2 className="display max-w-3xl text-[clamp(2.25rem,5vw,4rem)]">Everything a growing brand needs, priced up front.</h2>
      <p className="mt-4 max-w-xl text-lg text-mist">Tap a card to jump straight to it.</p>
      <MagicBento
        className="mt-10"
        items={ITEMS}
        columns={4}
        rowHeight={190}
        gap={14}
        radius={24}
        theme="dark"
        glowColor="255, 79, 163"
        enableSpotlight
        enableBorderGlow
        enableTilt={false}
        enableMagnetism
        clickEffect
        textAutoHide={false}
        onItemClick={(_, i) => scrollToId(ITEMS[i].target)}
      />
    </section>
  );
}
