import { useEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { gsap } from 'gsap';
import { prefersReducedMotion } from '../../lib/motion';

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  /** 'sheet' slides up from the bottom (mobile order), 'drawer' from the right (checkout). */
  variant?: 'drawer' | 'sheet';
  wide?: boolean;
}

/** Accessible dialog: Escape closes, focus moves in and returns, Tab stays inside, page scroll locks. */
export default function Dialog({ open, onClose, title, children, variant = 'drawer', wide }: DialogProps) {
  const panel = useRef<HTMLDivElement>(null);
  const scrim = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    const prevFocus = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const p = panel.current!;
    p.focus();

    if (!prefersReducedMotion()) {
      gsap.fromTo(scrim.current, { opacity: 0 }, { opacity: 1, duration: 0.25 });
      gsap.fromTo(
        p,
        variant === 'drawer' ? { xPercent: 100 } : { yPercent: 100 },
        { xPercent: 0, yPercent: 0, duration: 0.45, ease: 'expo.out' },
      );
    }

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeRef.current();
      if (e.key !== 'Tab') return;
      const f = p.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),input,textarea,select,[tabindex]:not([tabindex="-1"])');
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
      prevFocus?.focus?.();
    };
  }, [open, variant]);

  if (!open) return null;
  const pos =
    variant === 'drawer'
      ? `right-0 top-0 h-dvh w-full ${wide ? 'sm:max-w-3xl' : 'sm:max-w-lg'}`
      : 'bottom-0 inset-x-0 max-h-[88dvh] rounded-t-2xl';

  return createPortal(
    <div className="fixed inset-0 z-50">
      <div ref={scrim} className="absolute inset-0 bg-ink/40" onClick={onClose} aria-hidden />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className={`absolute ${pos} bg-paper flex flex-col outline-none shadow-[0_0_0_1px_var(--color-ink-faint)]`}
      >
        <div className="flex items-center justify-between gap-4 px-6 pt-5 pb-3">
          <h2 className="font-display text-3xl font-bold">{title}</h2>
          <button onClick={onClose} className="size-10 -mr-2 grid place-items-center rounded-full hover:bg-ink/10" aria-label="Close">
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 pb-6">{children}</div>
      </div>
    </div>,
    document.body,
  );
}
