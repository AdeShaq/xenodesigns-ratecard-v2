import AnimatedContent from '../../components/reactbits/AnimatedContent';
import { useStore } from '../../lib/store';

export default function Steps() {
  const { steps } = useStore().site;
  return (
    <section className="mx-auto max-w-7xl px-5 sm:px-8 py-20">
      <AnimatedContent className="grid gap-4 md:grid-cols-3" distance={50} stagger={0.12} duration={0.9} ease="power3.out">
        {steps.map(({ title, text }, i) => (
          <div key={i} className="card p-7">
            <span className="figure grid size-10 place-items-center rounded-full bg-white/8 text-sky">{i + 1}</span>
            <h3 className="display mt-6 text-2xl">{title}</h3>
            <p className="mt-2 text-mist">{text}</p>
          </div>
        ))}
      </AnimatedContent>
    </section>
  );
}
