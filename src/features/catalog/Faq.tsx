import { CONTACT } from '../../data/contact';

const QA: [string, string][] = [
  ['Are these prices final?', 'They are our real starting prices. Where you see a range, the final figure depends on scope, and we agree it with you before any work starts. Nothing is added later without your okay.'],
  ['How does payment work?', '60% to start and 40% when the work is done, before final files are handed over.'],
  ['What files do I get?', 'Everything you need to use your brand anywhere: PNG and SVG for the web, PDF for print, and source files where the package includes them. You own the final designs.'],
  ['What if I don\'t like the first draft?', 'Every package includes rounds of changes, and Flagship has unlimited. We start from your references, so first drafts usually land close.'],
  ['Can you do something that isn\'t listed?', 'Yes. Add the nearest service and leave a note, or message us. Items with notes are priced with you directly.'],
  ['How fast can you start?', 'As soon as the deposit and your brief are in. Timelines on each package count from the day we receive your brief.'],
];

export default function Faq() {
  return (
    <section id="faq" className="mx-auto grid max-w-7xl gap-10 px-5 py-24 sm:px-8 lg:grid-cols-[1fr_1.4fr] scroll-mt-24">
      <div>
        <h2 className="display text-[clamp(2.25rem,5vw,4rem)]">Questions, answered.</h2>
        <p className="mt-4 max-w-sm text-lg text-mist">Still unsure? <a className="text-snow underline decoration-pink underline-offset-4" href={CONTACT.whatsappLink} target="_blank" rel="noreferrer">Message us on WhatsApp</a>.</p>
      </div>
      <div className="divide-y divide-line border-y border-line">
        {QA.map(([q, a]) => (
          <details key={q} className="group py-5">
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
