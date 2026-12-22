import { picksFrom } from '../../lib/routes';
import { useStore } from '../../lib/store';
import FinalCta from '../catalog/FinalCta';
import Hero from '../catalog/Hero';
import Steps from '../catalog/Steps';
import { Reviews, Work } from './Proof';
import { CategoryCards, Picks, Wrap } from './sections';

/** Who we are, what most people pick, and a way into each category. */
export default function HomePage() {
  const { catalog, site } = useStore();
  return (
    <>
      <Hero />
      <div className="-mt-10 sm:-mt-20"><Work /></div>
      <Picks picks={picksFrom(catalog).slice(0, 6)} heading={site.picks.heading} intro={site.picks.intro} />
      <section className="pt-20 sm:pt-28">
        <Wrap>
          <h2 className="display max-w-3xl text-[clamp(1.75rem,4.6vw,3.5rem)]">{site.overview.heading}</h2>
          <p className="mb-8 mt-3 max-w-xl text-lg text-mist">{site.overview.intro}</p>
          <CategoryCards categories={catalog} />
        </Wrap>
      </section>
      <Reviews />
      <div className="pt-8"><Steps /></div>
      <FinalCta />
    </>
  );
}
