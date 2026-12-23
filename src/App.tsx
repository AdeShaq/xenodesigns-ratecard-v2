import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Grainient from './components/reactbits/Grainient';
import SiteLayout from './features/pages/SiteLayout';
import Curtain, { type CurtainHandle } from './features/shell/Curtain';
import Gate from './features/shell/Gate';
import Loader from './features/shell/Loader';
import { prefersReducedMotion } from './lib/motion';
import { parseRoute, type Route } from './lib/routes';
import { resetScroll, startSmoothScroll } from './lib/smooth';
import { KEYS, readJSON, writeJSON } from './lib/storage';
import { useStore } from './lib/store';

const Admin = lazy(() => import('./features/admin/Admin'));

/** loading -> gate (first visit to the home address) -> site. Links to a specific page skip the gate. */
type Phase = 'loading' | 'gate' | 'site';

export default function App() {
  const { catalog, site, sync, quoteMode, located } = useStore();
  const [hash, setHash] = useState(() => window.location.hash);
  const [entered] = useState(() => readJSON(KEYS.entered, false, sessionStorage));
  const [phase, setPhase] = useState<Phase>(parseRoute(hash).page === 'admin' ? 'site' : 'loading');
  const [gateOpen, setGateOpen] = useState(false);
  const curtain = useRef<CurtainHandle>(null);
  const live = useRef({ phase, hash });
  live.current = { phase, hash };

  useEffect(() => startSmoothScroll(), []);

  const titleOf = useCallback((r: Route) => {
    if (r.page === 'track') return site.tracks[r.track].name;
    if (r.page === 'category') return catalog.find(c => c.id === r.id)?.title ?? 'XENODESIGNS';
    return r.page === 'faq' ? 'Questions' : r.page === 'terms' ? 'Terms' : 'XENODESIGNS';
  }, [catalog, site.tracks]);

  const swap = useCallback(() => {
    setHash(window.location.hash);
    resetScroll();
    requestAnimationFrame(() => ScrollTrigger.refresh());
  }, []);

  useEffect(() => {
    const on = () => {
      const from = parseRoute(live.current.hash), to = parseRoute(window.location.hash);
      if (JSON.stringify(from) === JSON.stringify(to) && live.current.phase === 'site') { setHash(window.location.hash); return; }
      if (live.current.phase !== 'site' || from.page === 'admin' || to.page === 'admin' || prefersReducedMotion()) swap();
      else curtain.current?.play(titleOf(to), swap);
    };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, [swap, titleOf]);

  const route = parseRoute(hash);
  const admin = route.page === 'admin';
  const title = titleOf(route);
  useEffect(() => { document.title = admin ? 'Admin | XENODESIGNS' : title === 'XENODESIGNS' ? 'XENODESIGNS | Rate card' : `${title} | XENODESIGNS`; }, [title, admin]);

  const loaded = () => {
    const ask = route.page === 'home' && !entered && !quoteMode;
    setGateOpen(ask);
    setPhase(ask ? 'gate' : 'site');
  };
  const enter = (href: string) => {
    writeJSON(KEYS.entered, true, sessionStorage);
    if (window.location.hash !== href) window.location.hash = href;
    setHash(href);
    setPhase('site');
    resetScroll();
  };

  if (admin) {
    return (
      <>
        <Backdrop dim />
        <Suspense fallback={<p className="p-10">Loading admin…</p>}><Admin path={route.path} /></Suspense>
      </>
    );
  }
  return (
    <>
      <Backdrop />
      {phase === 'site' && <SiteLayout route={route} onReopenGate={() => { setGateOpen(true); setPhase('gate'); }} />}
      {gateOpen && <Gate onEnter={enter} onGone={() => setGateOpen(false)} />}
      {phase === 'loading' && <Loader ready={sync !== 'loading' && located} quick={entered} onDone={loaded} />}
      <Curtain ref={curtain} />
    </>
  );
}

/** One moving background, fixed behind every page and section. */
const Backdrop = ({ dim = false }: { dim?: boolean }) => (
  <div aria-hidden className="fixed inset-x-0 top-0 -z-10 h-lvh">
    <Grainient colors={['#0d0d0d', '#0d0d0d', '#1e3fd8', '#3d74f5']} angle={135} speed={0.25} grainAmount={0.09} softness={0.8} saturation={1.05} dpr={1} interactive={!dim} />
    <div className={`absolute inset-0 ${dim ? 'bg-night/75' : 'bg-night/40'}`} />
  </div>
);
