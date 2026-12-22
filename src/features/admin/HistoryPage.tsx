import { useCallback, useEffect, useState } from 'react';
import { DEFAULT_SITE, type SiteContent } from '../../data/site';
import { conform, isCatalog } from '../../lib/content';
import { useStore } from '../../lib/store';
import { getSupabase } from '../../lib/supabase';
import type { Category } from '../../lib/types';
import { PageTitle } from './Dashboard';
import type { Draft } from './fields';

interface Version { n: number; id: 'catalog' | 'site'; saved_at: string }

export default function HistoryPage({ catalog, site }: { catalog: Draft<Category[]>; site: Draft<SiteContent> }) {
  const { fullCatalog, site: liveSite } = useStore();
  const [list, setList] = useState<Version[] | null>(null);
  const [msg, setMsg] = useState('');

  const load = useCallback(async () => {
    const { data, error } = await (await getSupabase()).rpc('content_versions');
    if (error) setMsg('History did not load. Check your connection and reload the page.');
    else setList(data as Version[]);
  }, []);
  useEffect(() => { void load(); }, [load, fullCatalog, liveSite]); // a publish adds a version

  const restore = async (v: Version) => {
    const { data, error } = await (await getSupabase()).rpc('content_version', { p_n: v.n });
    if (error || (v.id === 'catalog' && !isCatalog(data))) { setMsg('That version could not be opened. Nothing was changed.'); return; }
    if (v.id === 'catalog') catalog.edit(data as Category[]);
    else site.edit(conform(DEFAULT_SITE, data));
    setMsg('Loaded. Look it over, then press Publish to make it live, or Discard to keep things as they are.');
  };

  return (
    <>
      <PageTitle title="History" intro="Each time you publish, the version it replaced is kept here. The last 50 of each are stored." />
      {msg && <p className="mb-4" role="status">{msg}</p>}
      <div className="card !rounded-2xl p-4">
        {!list && !msg && <p className="text-mist">Loading history…</p>}
        {list?.length === 0 && <p className="text-mist">No earlier versions yet. They appear once you publish a second change.</p>}
        <ul>
          {list?.map(v => (
            <li key={v.n} className="flex flex-wrap items-center justify-between gap-3 border-t border-line py-3 first:border-t-0">
              <div>
                <p className="font-medium">{v.id === 'catalog' ? 'Services and packages' : 'Page text and settings'}</p>
                <p className="text-sm text-mist">Published {new Date(v.saved_at).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}</p>
              </div>
              <button className="btn btn-ghost px-4 py-2 text-sm" onClick={() => void restore(v)}>Load this version</button>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
