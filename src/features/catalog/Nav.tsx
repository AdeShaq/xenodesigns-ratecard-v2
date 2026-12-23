import { useEffect, useState } from 'react';
import GlassSurface from '../../components/reactbits/GlassSurface';
import CurrencySwitch from '../../components/ui/CurrencySwitch';
import { categoryHref, trackHref, trackOf, type Route } from '../../lib/routes';
import { useStore } from '../../lib/store';

/** Floating glass bar. Turns solid-ish once you scroll past the hero. */
export default function Nav({ route, onReopenGate }: { route: Route; onReopenGate: () => void }) {
  const [scrolled, setScrolled] = useState(false);
  const { catalog, site } = useStore();
  const [menu, setMenu] = useState(false);
  const here = window.location.hash;
  // A track with one category is that category, so it gets a single link.
  const groups = (['design', 'dev'] as const).map(t => ({ t, name: site.tracks[t].name, cats: catalog.filter(c => trackOf(c) === t) })).filter(g => g.cats.length);
  const links = [...groups.flatMap(g => g.cats.length === 1 ? [[trackHref(g.t), g.cats[0].title]] : g.cats.map(c => [categoryHref(c.id), c.title])).slice(0, 5), ['#/faq', 'FAQ']];
  useEffect(() => setMenu(false), [route.page, here]);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  return (
    <div className="fixed inset-x-0 top-3 z-40 flex justify-center px-3 pointer-events-none">
      <GlassSurface
        width="min(100%, 980px)"
        height={60}
        borderRadius={30}
        backgroundOpacity={scrolled ? 0.35 : 0.1}
        refraction={false} distortionScale={0} blur={14}
        className="pointer-events-auto transition-[background] duration-300"
      >
        <nav className="flex w-full items-center justify-between gap-4 px-3 sm:px-4">
          <a href="#/" className="display text-[15px] tracking-tight pl-2">XENODESIGNS</a>
          <ul className="hidden md:flex items-center gap-1 text-sm">
            {links.map(([id, label]) => (
              <li key={id}>
                <a href={id} aria-current={here === id ? 'page' : undefined} className={`whitespace-nowrap rounded-full px-3 py-1.5 transition-colors hover:bg-white/10 hover:text-snow ${here === id ? 'bg-white/10 text-snow' : 'text-mist'}`}>{label}</a>
              </li>
            ))}
          </ul>
          <span className="ml-auto hidden sm:block md:ml-0"><CurrencySwitch compact /></span>
          <a href={site.contact.whatsappLink} target="_blank" rel="noreferrer" className="btn btn-ghost ml-auto py-2 px-4 text-sm sm:ml-0">Talk to us</a>
          <button className="grid size-10 place-items-center rounded-full bg-white/10 md:hidden" aria-label={menu ? 'Close menu' : 'Open menu'} aria-expanded={menu} onClick={() => setMenu(m => !m)}>
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2"><path d={menu ? 'M6 6l12 12M18 6L6 18' : 'M4 8h16M4 16h16'} /></svg>
          </button>
        </nav>
      </GlassSurface>
      {menu && (
        <ul className="pointer-events-auto absolute inset-x-3 top-[68px] rounded-3xl border border-line bg-night/95 p-2 md:hidden">
          {links.map(([id, label]) => (
            <li key={id}><a href={id} className="block w-full rounded-2xl px-4 py-3 text-left text-lg font-medium hover:bg-white/10">{label}</a></li>
          ))}
          <li className="flex items-center justify-between gap-3 px-4 py-3"><span className="text-mist">Prices for</span><CurrencySwitch /></li>
          <li><button className="w-full rounded-2xl px-4 py-3 text-left text-mist hover:bg-white/10" onClick={onReopenGate}>Choose again: {site.tracks.design.name.toLowerCase()} or {site.tracks.dev.name.toLowerCase()}</button></li>
        </ul>
      )}
    </div>
  );
}
