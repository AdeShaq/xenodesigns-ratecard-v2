import ClickSpark from '../reactbits/ClickSpark';

interface StepperProps {
  value: number;
  onChange: (n: number) => void;
  label: string;
}

/** Quantity control. The first add is a single "Add" pill; after that it becomes − n +. */
export default function Stepper({ value, onChange, label }: StepperProps) {
  if (value === 0) {
    return (
      <ClickSpark sparkColor={['#FF4FA3', '#2F4BA0']} sparkCount={10} sparkRadius={22} sparkSize={8} duration={420}>
        <button onClick={() => onChange(1)} className="btn btn-line py-2 px-5 text-sm" aria-label={`Add ${label}`}>
          Add
        </button>
      </ClickSpark>
    );
  }
  return (
    <div className="inline-flex items-center rounded-full bg-ink text-sheet" role="group" aria-label={`${label} quantity`}>
      <button onClick={() => onChange(value - 1)} className="size-9 grid place-items-center rounded-full hover:bg-white/15" aria-label={value === 1 ? `Remove ${label}` : `One less ${label}`}>
        {value === 1 ? (
          <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2"><path d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12" /></svg>
        ) : (
          <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M6 12h12" /></svg>
        )}
      </button>
      <span className="figure w-7 text-center text-lg" aria-live="polite">{value}</span>
      <button onClick={() => onChange(value + 1)} className="size-9 grid place-items-center rounded-full hover:bg-white/15" aria-label={`One more ${label}`}>
        <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M6 12h12M12 6v12" /></svg>
      </button>
    </div>
  );
}
