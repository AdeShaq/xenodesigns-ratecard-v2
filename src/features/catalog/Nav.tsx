import { useEffect, useState } from 'react';
import GlassSurface from '../../components/reactbits/GlassSurface';
import { CONTACT } from '../../data/contact';
import { scrollToId } from '../../lib/smooth';

const LINKS = [
  ['brand', 'Branding'],
  ['graphics', 'Graphics'],
  ['clothing', 'Clothing'],
  ['web', 'Websites'],
  ['faq', 'FAQ'],
] as const;

/** Floating glass bar. Turns solid-ish once you scroll past the hero. */
export default function Nav() {
  const [scrolled, setScrolled] = useState(false);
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
            {LINKS.map(([id, label]) => (
              <li key={id}>
                <button onClick={() => scrollToId(id)} className="rounded-full px-3 py-1.5 text-mist hover:text-snow hover:bg-white/10 transition-colors">{label}</button>
              </li>
            ))}
          </ul>
          <a href={CONTACT.whatsappLink} target="_blank" rel="noreferrer" className="btn btn-ghost py-2 px-4 text-sm">Talk to us</a>
        </nav>
      </GlassSurface>
    </div>
  );
}
