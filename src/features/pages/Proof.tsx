import { useRef } from 'react';
import AnimatedContent from '../../components/reactbits/AnimatedContent';
import { useStore } from '../../lib/store';
import { Wrap } from './sections';

/** Entries for these sections. Something with no section can appear anywhere. */
const forSections = <T extends { section: string }>(items: T[], sections?: string[]) =>
  sections ? items.filter(i => sections.includes(i.section) || !i.section) : items;

/** Real work, in a strip you can drag, swipe or tab through. */
export function Work({ sections }: { sections?: string[] }) {
  const { site } = useStore();
  const items = forSections(site.work.filter(w => w.image), sections);
  const row = useRef<HTMLUListElement>(null);
  if (!items.length) return null;
  const step = (dir: number) => row.current?.scrollBy({ left: dir * row.current.clientWidth * 0.8, behavior: 'smooth' });
  return (
    <section className="pt-20 sm:pt-28">
      <Wrap className="flex flex-wrap items-end justify-between gap-4">
        <h2 className="display text-[clamp(1.75rem,4.6vw,3.5rem)]">{site.proof.workHeading}</h2>
        <div className="flex items-center gap-2">
          <a className="mr-3 underline underline-offset-4 hover:text-sky" href={site.contact.portfolio} target="_blank" rel="noreferrer">Full portfolio</a>
          {items.length > 3 && [-1, 1].map(d => (
            <button key={d} onClick={() => step(d)} aria-label={d < 0 ? 'Show earlier work' : 'Show more work'} className="hidden size-11 place-items-center rounded-full bg-white/10 hover:bg-white/20 sm:grid">
              <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2"><path d={d < 0 ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'} /></svg>
            </button>
          ))}
        </div>
      </Wrap>
      <ul ref={row} className="no-scrollbar mt-8 flex gap-4 overflow-x-auto overscroll-x-contain px-5 pb-2 sm:px-[max(2rem,calc((100vw-80rem)/2+2rem))]">
        {items.map((w, i) => {
          const body = (
            <>
              <span className="block h-64 overflow-hidden rounded-3xl bg-[#1b1b1b] sm:h-96">
                <img src={w.image} alt={`${w.title}, ${w.kind.toLowerCase()}`} loading="lazy" decoding="async" draggable={false} onContextMenu={e => e.preventDefault()}
                  className="h-full w-auto min-w-44 max-w-[82vw] select-none object-cover transition-transform duration-700 ease-out hover:scale-[1.03] sm:max-w-none sm:object-contain" />
              </span>
              <span className="mt-3 block font-semibold">{w.title}</span>
              <span className="block text-sm text-mist">{w.kind}</span>
            </>
          );
          return <li key={i} className="shrink-0">{w.link ? <a href={w.link} target="_blank" rel="noreferrer">{body}</a> : body}</li>;
        })}
      </ul>
    </section>
  );
}

export function Reviews({ sections, max = 6 }: { sections?: string[]; max?: number }) {
  const { site } = useStore();
  const items = forSections(site.reviews.filter(r => r.quote), sections).slice(0, max);
  if (!items.length) return null;
  return (
    <section className="pt-20 sm:pt-28">
      <Wrap>
        <h2 className="display text-[clamp(1.75rem,4.6vw,3.5rem)]">{site.proof.reviewsHeading}</h2>
        <AnimatedContent className={`mt-8 grid gap-4 ${items.length > 1 ? 'md:grid-cols-2' : 'max-w-3xl'} ${items.length > 2 ? 'xl:grid-cols-3' : ''}`} distance={44} stagger={0.08} duration={0.9} ease="power3.out" threshold={0.08}>
          {items.map((r, i) => (
            <figure key={i} className="card flex flex-col p-6 sm:p-7">
              <blockquote className="flex-1 text-[17px] leading-relaxed">“{r.quote}”</blockquote>
              <figcaption className="mt-5"><span className="block font-semibold">{r.name}</span><span className="text-sm text-mist">{r.role}</span></figcaption>
            </figure>
          ))}
        </AnimatedContent>
      </Wrap>
    </section>
  );
}
