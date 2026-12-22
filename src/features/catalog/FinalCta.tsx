import Grainient from '../../components/reactbits/Grainient';
import { scrollToId } from '../../lib/smooth';
import { useStore } from '../../lib/store';

export default function FinalCta() {
  const { cta, contact } = useStore().site;
  return (
    <section className="px-3 sm:px-5 pb-12">
      <div className="relative isolate mx-auto max-w-7xl overflow-hidden rounded-[36px] px-6 py-20 text-center sm:px-12 sm:py-28">
        <div className="absolute inset-0 -z-10">
          <Grainient colors={['#0d0d0d', '#1e3fd8', '#3d74f5', '#7fb8ff']} angle={200} speed={0.3} grainAmount={0.1} interactive />
          <div className="absolute inset-0 bg-night/40" />
        </div>
        <h2 className="display mx-auto max-w-3xl text-[clamp(2.5rem,6vw,5rem)]">{cta.heading}</h2>
        <p className="mx-auto mt-5 max-w-xl text-lg text-snow/90">{cta.text}</p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <button className="btn bg-snow text-night hover:bg-white" onClick={() => scrollToId('brand')}>Choose a package</button>
          <a className="btn btn-ghost backdrop-blur" href={contact.whatsappLink} target="_blank" rel="noreferrer">Ask a question first</a>
        </div>
      </div>
    </section>
  );
}
