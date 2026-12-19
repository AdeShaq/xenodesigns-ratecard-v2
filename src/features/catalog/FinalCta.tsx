import Grainient from '../../components/reactbits/Grainient';
import { CONTACT } from '../../data/contact';
import { scrollToId } from '../../lib/smooth';

export default function FinalCta() {
  return (
    <section className="px-3 sm:px-5 pb-28">
      <div className="relative isolate mx-auto max-w-7xl overflow-hidden rounded-[36px] px-6 py-20 text-center sm:px-12 sm:py-28">
        <div className="absolute inset-0 -z-10">
          <Grainient colors={['#2f4ba0', '#ff4fa3', '#8ea2ff', '#1b2558']} angle={200} speed={0.3} grainAmount={0.1} interactive />
          <div className="absolute inset-0 bg-night/35" />
        </div>
        <h2 className="display mx-auto max-w-3xl text-[clamp(2.5rem,6vw,5rem)]">Your next customer is judging your brand right now.</h2>
        <p className="mx-auto mt-5 max-w-xl text-lg text-snow/85">Pick a package today and have it in hand within two weeks.</p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <button className="btn bg-snow text-night hover:bg-white" onClick={() => scrollToId('brand')}>Choose a package</button>
          <a className="btn btn-ghost backdrop-blur" href={CONTACT.whatsappLink} target="_blank" rel="noreferrer">Ask a question first</a>
        </div>
      </div>
    </section>
  );
}
