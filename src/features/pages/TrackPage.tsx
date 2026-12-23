import type { Track } from '../../lib/types';
import Faq from '../catalog/Faq';
import PageHeader from './PageHeader';
import { Reviews, Work } from './Proof';
import { CategoryBody, CategoryCards, Picks, useTrack, Wrap } from './sections';

/** The room behind a door. One category shows its services directly; several show picks, then a way into each. */
export default function TrackPage({ track }: { track: Track }) {
  const { categories, picks, text } = useTrack(track);
  const other = useTrack(track === 'design' ? 'dev' : 'design');
  return (
    <>
      <PageHeader title={text.heading} intro={text.intro} />
      {categories.length === 0 && <Wrap className="py-16"><p className="text-lg">Nothing is listed here right now.</p></Wrap>}
      {categories.length === 1 && <CategoryBody category={categories[0]} />}
      {categories.length > 1 && (
        <>
          <div className="-mt-8 sm:-mt-14"><Picks picks={picks.slice(0, 6)} heading="Recommended" /></div>
          <section className="pt-20 sm:pt-28">
            <Wrap>
              <h2 className="display mb-8 text-[clamp(1.75rem,4.6vw,3.5rem)]">{track === 'dev' ? 'What do you need built?' : 'What do you need designed?'}</h2>
              <CategoryCards categories={categories} />
            </Wrap>
          </section>
        </>
      )}
      <Work sections={categories.map(c => c.id)} />
      <Reviews sections={categories.map(c => c.id)} max={3} />
      {other.categories.length > 0 && (
        <Wrap className="pt-16">
          <a href={other.href} className="card flex flex-wrap items-center justify-between gap-4 p-6 transition-colors hover:border-bright sm:p-8">
            <span><span className="display block text-2xl">Also need {other.text.name.toLowerCase()}?</span><span className="mt-1 block text-mist">{other.text.door} It all goes on one invoice.</span></span>
            <span className="btn btn-ghost">Go to {other.text.name.toLowerCase()}</span>
          </a>
        </Wrap>
      )}
      <Faq />
    </>
  );
}
