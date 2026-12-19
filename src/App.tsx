import { lazy, Suspense, useEffect, useState } from 'react';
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
  if (hash.startsWith('#/admin')) {
    return (
      <Suspense fallback={<p className="p-10">Loading admin…</p>}>
        <Admin />
      </Suspense>
    );
  }
  return <RateCard />;
}
