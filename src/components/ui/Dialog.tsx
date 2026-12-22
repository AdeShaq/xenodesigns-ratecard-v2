import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { gsap } from 'gsap';
import { prefersReducedMotion } from '../../lib/motion';
import { pauseScroll } from '../../lib/smooth';

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  /** 'sheet' slides up from the bottom (mobile order), 'drawer' from the right (checkout). */
  variant?: 'drawer' | 'sheet';
  wide?: boolean;
  /** Stays pinned at the bottom while the content scrolls. */
  footer?: ReactNode;
}

/** Accessible dialog: Escape closes, focus moves in and returns, Tab stays inside, page scroll locks. */
export default function Dialog({ open, onClose, title, children, variant = 'drawer', wide, footer }: DialogProps) {
  const panel = useRef<HTMLDivElement>(null);
  const scrim = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  // Stays mounted while it slides away, showing what it last held.
  const [mounted, setMounted] = useState(open);
  const last = useRef({ title, children, footer });
  if (open) last.current = { title, children, footer };
  useEffect(() => {
    if (open) { setMounted(true); return; }
    if (!panel.current || prefersReducedMotion()) { setMounted(false); return; }
    const tl = gsap.timeline({ onComplete: () => setMounted(false) })
      .to(scrim.current, { opacity: 0, duration: 0.3 }, 0)
      .to(panel.current, { ...(variant === 'drawer' ? { xPercent: 100 } : { yPercent: 100 }), duration: 0.32, ease: 'power3.in' }, 0);
    return () => { tl.kill(); };
  }, [open, variant]);

  useEffect(() => {
    if (!open || !mounted) return;
    const prevFocus = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    pauseScroll(true);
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
      pauseScroll(false);
      prevFocus?.focus?.();
    };
  }, [open, mounted, variant]);

  if (!mounted) return null;
  const view = last.current;
  const pos =
    variant === 'drawer'
      ? `right-0 top-0 h-dvh w-full ${wide ? 'sm:max-w-[850px]' : 'sm:max-w-lg'}`
      : 'bottom-0 inset-x-0 max-h-[90dvh] rounded-t-3xl';

  return createPortal(
    <div className="fixed inset-0 z-50" inert={!open}>
      <div ref={scrim} className="absolute inset-0 bg-night/70 backdrop-blur-sm" onClick={onClose} aria-hidden />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label={view.title}
        tabIndex={-1}
        className={`absolute ${pos} bg-night-2 flex flex-col outline-none border-l border-line`}
      >
        <div className="flex items-center justify-between gap-4 px-6 pt-5 pb-3">
          <h2 className="display text-2xl">{view.title}</h2>
          <button onClick={onClose} className="size-10 -mr-2 grid place-items-center rounded-full hover:bg-white/10" aria-label="Close">
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>
        <div className="flex-1 overflow-y-auto overscroll-contain px-6 pb-6" data-lenis-prevent>{view.children}</div>
        {view.footer && <div className="shrink-0 border-t border-line px-6 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">{view.footer}</div>}
      </div>
    </div>,
    document.body,
  );
}
