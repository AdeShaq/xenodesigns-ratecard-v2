import { useStore } from '../../lib/store';

export default function Faq({ asPage = false }: { asPage?: boolean }) {
  const Title = asPage ? 'h1' : 'h2';
  const { faq, contact } = useStore().site;
  return (
    <section id="faq" className="mx-auto grid max-w-7xl gap-10 px-5 py-24 sm:px-8 lg:grid-cols-[1fr_1.4fr] scroll-mt-24">
      <div>
        <Title className="display text-[clamp(2.25rem,5vw,4rem)]">Questions, answered.</Title>
        <p className="mt-4 max-w-sm text-lg text-mist">Still unsure? <a className="text-snow underline decoration-bright underline-offset-4" href={contact.whatsappLink} target="_blank" rel="noreferrer">Message us on WhatsApp</a>.</p>
      </div>
      <div className="divide-y divide-line border-y border-line">
        {faq.map(({ q, a }, i) => (
          <details key={i} className="group py-5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-lg font-medium">
              {q}
              <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full bg-white/8 transition-transform duration-300 group-open:rotate-45">+</span>
            </summary>
            <p className="mt-3 max-w-prose text-mist">{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
