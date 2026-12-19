import AnimatedContent from '../../components/reactbits/AnimatedContent';

const STEPS = [
  ['Pick what you need', 'Add a package or single pieces. Your total updates as you go, in naira and dollars.'],
  ['Tell us the details', 'Leave a note on anything specific. Items with notes get priced with you, never guessed.'],
  ['Send your invoice', 'Get a PDF or image in one tap and send it to us on WhatsApp. We confirm and start.'],
] as const;

export default function Steps() {
  return (
    <section className="mx-auto max-w-7xl px-5 sm:px-8 py-20">
      <AnimatedContent className="grid gap-4 md:grid-cols-3" distance={50} stagger={0.12} duration={0.9} ease="power3.out">
        {STEPS.map(([t, d], i) => (
          <div key={t} className="card p-7">
            <span className="figure grid size-10 place-items-center rounded-full bg-white/8 text-pink">{i + 1}</span>
            <h3 className="display mt-6 text-2xl">{t}</h3>
            <p className="mt-2 text-mist">{d}</p>
          </div>
        ))}
      </AnimatedContent>
    </section>
  );
}
