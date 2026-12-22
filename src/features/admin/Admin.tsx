import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { getSupabase, SUPABASE_KEY, SUPABASE_URL } from '../../lib/supabase';
import { useStore } from '../../lib/store';
import CatalogEditor from './CatalogEditor';
import { Field } from './fields';
import SiteEditor from './SiteEditor';

type Access = 'checking' | 'signed-out' | 'not-owner' | 'owner' | 'unreachable';

const setupCode = () => new URLSearchParams(location.hash.split('?')[1] ?? '').get('setup');

/** The screen only decides what to show. The database is what refuses writes from anyone but the owner. */
export default function Admin() {
  const [access, setAccess] = useState<Access>('checking');
  const { setQuoteMode } = useStore();

  useEffect(() => {
    let stop: (() => void) | undefined;
    let gone = false;
    void (async () => {
      const db = await getSupabase();
      const check = async (signedIn: boolean) => {
        if (!signedIn) return setAccess('signed-out');
        const { data, error } = await db.rpc('is_admin');
        if (!gone) setAccess(error ? 'unreachable' : data ? 'owner' : 'not-owner');
      };
      // Deferred: Supabase must not be called from inside its own auth callback.
      const { data } = db.auth.onAuthStateChange((event, session) => {
        if (event !== 'TOKEN_REFRESHED' && event !== 'USER_UPDATED') setTimeout(() => void check(!!session), 0);
      });
      if (gone) data.subscription.unsubscribe();
      else stop = () => data.subscription.unsubscribe();
    })();
    return () => { gone = true; stop?.(); };
  }, []);

  const signOut = async () => {
    setQuoteMode(false);
    await (await getSupabase()).auth.signOut({ scope: 'local' });
  };

  if (access === 'checking') return <Shell><p className="text-mist">Checking your sign-in…</p></Shell>;
  if (access === 'unreachable') {
    return (
      <Shell>
        <h1 className="display text-3xl">Can't reach the server</h1>
        <p className="mt-3 text-mist">You're still signed in. Check your connection and try again.</p>
        <button className="btn btn-accent mt-6 w-full" onClick={() => location.reload()}>Try again</button>
      </Shell>
    );
  }
  if (access === 'owner') return <Dashboard onSignOut={signOut} />;
  if (access === 'not-owner') {
    return (
      <Shell>
        <h1 className="display text-3xl">Not the owner account</h1>
        <p className="mt-3 text-mist">This account can't edit the rate card.</p>
        <button className="btn btn-accent mt-6 w-full" onClick={signOut}>Sign out</button>
      </Shell>
    );
  }
  return <SignIn code={setupCode()} />;
}

const Shell = ({ children }: { children: ReactNode }) => (
  <div className="grid min-h-dvh place-items-center p-6">
    <div className="card w-full max-w-sm p-8">
      {children}
      <a href="#/" className="mt-6 block text-sm text-mist underline underline-offset-4">Back to the rate card</a>
    </div>
  </div>
);

function SignIn({ code }: { code: string | null }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true); setError('');
    try {
      if (code) {
        const res = await fetch(`${SUPABASE_URL}/functions/v1/claim-owner`, {
          method: 'POST',
          headers: { apikey: SUPABASE_KEY, 'Content-Type': 'application/json' },
          body: JSON.stringify({ code, email, password }),
        });
        const body = await res.json();
        if (!res.ok) { setError(body.error ?? 'Setup failed. Try again.'); return; }
        history.replaceState(null, '', '#/admin');
      }
      const { error } = await (await getSupabase()).auth.signInWithPassword({ email: email.trim(), password });
      if (error) setError(error.code === 'invalid_credentials' ? 'That email and password don\'t match. Check both and try again.' : error.message);
    } catch {
      setError('Could not reach the server. Check your connection and try again.');
    } finally { setBusy(false); }
  };

  return (
    <Shell>
      <h1 className="display text-3xl">{code ? 'Create your admin login' : 'Studio admin'}</h1>
      {code && <p className="mt-3 text-mist">This becomes the only account that can edit the rate card. The link works once.</p>}
      <form className="mt-6 space-y-4" onSubmit={submit}>
        <Field label="Email" type="email" autoComplete="username" required value={email} onChange={setEmail} />
        <Field label={code ? 'Choose a password (10 characters or more)' : 'Password'} type="password" required minLength={code ? 10 : undefined}
          autoComplete={code ? 'new-password' : 'current-password'} value={password} onChange={setPassword} />
        {error && <p className="text-sm text-alert" role="alert">{error}</p>}
        <button className="btn btn-accent w-full" disabled={busy}>{busy ? 'One moment…' : code ? 'Create login' : 'Sign in'}</button>
      </form>
    </Shell>
  );
}

const TABS = [['catalog', 'Services and prices'], ['site', 'Page text'], ['account', 'Account']] as const;

function Dashboard({ onSignOut }: { onSignOut: () => void }) {
  const { sync, refresh, quoteMode, setQuoteMode } = useStore();
  const [tab, setTab] = useState<(typeof TABS)[number][0]>('catalog');

  return (
    <div className="mx-auto max-w-5xl px-5 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="display text-4xl">Edit the rate card</h1>
          <p className="mt-2 text-sm text-mist">Saving updates the live site straight away, including pages people already have open.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="btn btn-ghost py-2" onClick={() => { setQuoteMode(!quoteMode); if (!quoteMode) location.hash = '#/'; }}>
            {quoteMode ? 'Turn quote mode off' : 'Start a client quote'}
          </button>
          <a href="#/" className="btn btn-ghost py-2">View site</a>
          <button className="btn btn-ghost py-2" onClick={onSignOut}>Sign out</button>
        </div>
      </div>

      <div className="mt-8 flex gap-1 overflow-x-auto no-scrollbar" role="tablist">
        {TABS.map(([id, label]) => (
          <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
            className={`shrink-0 rounded-full px-4 py-2 font-medium ${tab === id ? 'bg-snow text-night' : 'text-mist hover:text-snow'}`}>{label}</button>
        ))}
      </div>

      {/* Never edit from a stale copy: saving it would overwrite the real content. */}
      {sync === 'loading' && <p className="mt-8 text-mist">Loading the live content…</p>}
      {sync === 'offline' && (
        <div className="card mt-8 p-6">
          <p>Can't reach the database, so editing is paused to protect the live content.</p>
          <button className="btn btn-accent mt-4" onClick={() => void refresh()}>Try again</button>
        </div>
      )}
      <div hidden={sync === 'offline'}>
        {/* Both editors stay mounted so switching tabs never drops unsaved work. */}
        {sync !== 'loading' && <div hidden={tab !== 'catalog'}><CatalogEditor /></div>}
        {sync !== 'loading' && <div hidden={tab !== 'site'}><SiteEditor /></div>}
      </div>
      {tab === 'account' && <Account />}
    </div>
  );
}

function Account() {
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState('');
  return (
    <form className="card mt-8 max-w-md space-y-4 p-6" onSubmit={async e => {
      e.preventDefault(); setMsg('');
      const { error } = await (await getSupabase()).auth.updateUser({ password });
      setMsg(error ? error.message : 'Password changed.');
      if (!error) setPassword('');
    }}>
      <h2 className="display text-2xl">Change password</h2>
      <Field label="New password (10 characters or more)" type="password" autoComplete="new-password" minLength={10} required value={password} onChange={setPassword} />
      <button className="btn btn-accent">Change password</button>
      <p className="min-h-5 text-sm text-mist" role="status">{msg}</p>
    </form>
  );
}
