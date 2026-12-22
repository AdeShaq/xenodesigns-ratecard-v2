import { useEffect, useState } from 'react';
import GlassSurface from '../../components/reactbits/GlassSurface';
import { scrollToId } from '../../lib/smooth';
import { useStore } from '../../lib/store';

/** Floating glass bar. Turns solid-ish once you scroll past the hero. */
export default function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const { catalog, site } = useStore();
  const [menu, setMenu] = useState(false);
  const links = [...catalog.slice(0, 5).map(c => [c.id, c.title]), ['faq', 'FAQ']];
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
                <button onClick={() => scrollToId(id)} className="whitespace-nowrap rounded-full px-3 py-1.5 text-mist hover:text-snow hover:bg-white/10 transition-colors">{label}</button>
              </li>
            ))}
          </ul>
          <a href={site.contact.whatsappLink} target="_blank" rel="noreferrer" className="btn btn-ghost ml-auto py-2 px-4 text-sm md:ml-0">Talk to us</a>
          <button className="grid size-10 place-items-center rounded-full bg-white/10 md:hidden" aria-label={menu ? 'Close menu' : 'Open menu'} aria-expanded={menu} onClick={() => setMenu(m => !m)}>
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2"><path d={menu ? 'M6 6l12 12M18 6L6 18' : 'M4 8h16M4 16h16'} /></svg>
          </button>
        </nav>
      </GlassSurface>
      {menu && (
        <ul className="pointer-events-auto absolute inset-x-3 top-[68px] rounded-3xl border border-line bg-night/95 p-2 md:hidden">
          {links.map(([id, label]) => (
            <li key={id}><button className="w-full rounded-2xl px-4 py-3 text-left text-lg font-medium hover:bg-white/10" onClick={() => { setMenu(false); scrollToId(id); }}>{label}</button></li>
          ))}
        </ul>
      )}
    </div>
  );
}
