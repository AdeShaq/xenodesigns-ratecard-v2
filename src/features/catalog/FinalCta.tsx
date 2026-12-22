import { trackHref } from '../../lib/routes';
import { useStore } from '../../lib/store';

export default function FinalCta() {
  const { cta, contact, tracks } = useStore().site;
  return (
    <section className="px-3 sm:px-5 pb-12">
      <div className="mx-auto max-w-7xl rounded-[36px] bg-[radial-gradient(120%_140%_at_85%_0%,#3d74f5_0%,#1e3fd8_45%,#13277f_100%)] px-6 py-20 text-center sm:px-12 sm:py-28">
        <h2 className="display mx-auto max-w-3xl text-[clamp(2.5rem,6vw,5rem)]">{cta.heading}</h2>
        <p className="mx-auto mt-5 max-w-xl text-lg text-snow/90">{cta.text}</p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <a className="btn bg-snow text-night hover:bg-white" href={trackHref('design')}>{tracks.design.name} services</a>
          <a className="btn bg-snow text-night hover:bg-white" href={trackHref('dev')}>{tracks.dev.name} services</a>
          <a className="btn btn-ghost backdrop-blur" href={contact.whatsappLink} target="_blank" rel="noreferrer">Ask a question first</a>
        </div>
      </div>
    </section>
  );
}
