import { categoryHref, trackHref, trackOf } from '../../lib/routes';
import { useStore } from '../../lib/store';
import Faq from '../catalog/Faq';
import PageHeader from './PageHeader';
import { Reviews, Work } from './Proof';
import { CategoryBody, Wrap } from './sections';

export default function CategoryPage({ id }: { id: string }) {
  const { catalog, site } = useStore();
  const c = catalog.find(x => x.id === id);
  if (!c) return <PageHeader title="This page has moved" intro="The section you opened is not on the rate card any more." back={{ href: '#/', label: 'home' }} />;
  const track = trackOf(c);
  const siblings = catalog.filter(x => trackOf(x) === track);
  const next = siblings[(siblings.indexOf(c) + 1) % siblings.length];
  return (
    <>
      <PageHeader title={c.title} intro={c.intro} back={{ href: trackHref(track), label: site.tracks[track].name.toLowerCase() }}>
        {siblings.length > 1 && (
          <nav aria-label={site.tracks[track].name} className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:px-0">
            {siblings.map(x => <a key={x.id} href={categoryHref(x.id)} aria-current={x.id === id ? 'page' : undefined} className={`chip shrink-0 !px-4 !py-2 !text-[15px] transition-colors ${x.id === id ? 'bg-snow text-night' : 'bg-white/10 hover:bg-white/20'}`}>{x.title}</a>)}
          </nav>
        )}
      </PageHeader>
      <CategoryBody category={c} />
      <Work sections={[c.id]} />
      <Reviews sections={[c.id]} max={3} />
      {next && next.id !== id && (
        <Wrap className="pt-16">
          <a href={categoryHref(next.id)} className="card flex flex-wrap items-center justify-between gap-4 p-6 transition-colors hover:border-bright sm:p-8">
            <span><span className="text-mist">Next</span><span className="display block text-3xl">{next.title}</span></span>
            <span className="btn btn-ghost">Open</span>
          </a>
        </Wrap>
      )}
      <Faq />
    </>
  );
}
