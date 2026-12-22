import { lazy, Suspense, useEffect, useState } from 'react';
import Grainient from './components/reactbits/Grainient';
import RateCard from './features/catalog/RateCard';
import { startSmoothScroll } from './lib/smooth';

const Admin = lazy(() => import('./features/admin/Admin'));

const useHash = () => {
  const [hash, setHash] = useState(() => window.location.hash || '#/');
  useEffect(() => {
    const on = () => setHash(window.location.hash || '#/');
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return hash;
};

export default function App() {
  const hash = useHash();
  useEffect(() => startSmoothScroll(), []);
  const admin = hash.startsWith('#/admin');
  return (
    <>
      <Backdrop dim={admin} />
      {admin ? (
        <Suspense fallback={<p className="p-10">Loading admin…</p>}>
          <Admin path={hash.slice('#/admin'.length).split('?')[0].replace(/^\//, '')} />
        </Suspense>
      ) : <RateCard />}
    </>
  );
}

/** One moving background, fixed behind every page and section. */
const Backdrop = ({ dim }: { dim: boolean }) => (
  <div aria-hidden className="fixed inset-x-0 top-0 -z-10 h-lvh">
    <Grainient colors={['#0d0d0d', '#0d0d0d', '#1e3fd8', '#3d74f5']} angle={135} speed={0.25} grainAmount={0.09} softness={0.8} saturation={1.05} dpr={1} interactive={!dim} />
    <div className={`absolute inset-0 ${dim ? 'bg-night/75' : 'bg-night/40'}`} />
  </div>
);
