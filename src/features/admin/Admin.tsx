import { useState } from 'react';
import { KEYS, readJSON, writeJSON } from '../../lib/storage';
import CatalogEditor from './CatalogEditor';

// Tolerate stray quotes or whitespace pasted into the hosting dashboard.
const HASH = (import.meta.env.VITE_ADMIN_PASS_HASH as string | undefined)?.replace(/["'\s]/g, '').toLowerCase();
const HASH_VALID = !!HASH && /^[0-9a-f]{64}$/.test(HASH);

async function sha256(text: string) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}

/**
 * The passcode is checked against a SHA-256 hash supplied at build time, so no secret lives in
 * the source. This is a convenience lock for a static site, not real authentication: anyone can
 * still edit their own browser's copy. Prices that matter belong on a server.
 */
export default function Admin() {
  const [ok, setOk] = useState(() => readJSON(KEYS.admin, false, sessionStorage));
  const [code, setCode] = useState('');
  const [error, setError] = useState('');

  if (ok) return <CatalogEditor onLock={() => { sessionStorage.removeItem(KEYS.admin); setOk(false); }} />;

  return (
    <div className="min-h-dvh grid place-items-center p-6">
      <form
        className="w-full max-w-sm card p-8"
        onSubmit={async e => {
          e.preventDefault();
          if (!HASH) return;
          if ((await sha256(code.trim())) === HASH) { writeJSON(KEYS.admin, true, sessionStorage); setOk(true); }
          else setError(HASH_VALID
            ? 'That passcode is wrong. Check it and try again.'
            : 'The saved VITE_ADMIN_PASS_HASH is not a 64-character SHA-256 hash, so no passcode can match. It looks like a plain passcode was saved instead. Generate the hash (see .env.example), save it in your hosting settings and redeploy.');
        }}
      >
        <h1 className="display text-3xl">Studio admin</h1>
        {HASH ? (
          <>
            <label htmlFor="pass" className="mt-6 block font-medium">Passcode</label>
            <input id="pass" type="password" autoComplete="current-password" className="field mt-1.5" value={code} onChange={e => { setCode(e.target.value); setError(''); }} />
            {error && <p className="mt-2 text-sm text-alert" role="alert">{error}</p>}
            <button className="btn btn-pink w-full mt-6">Unlock</button>
          </>
        ) : (
          <p className="mt-4 text-mist">Admin is off for this build. Set <code>VITE_ADMIN_PASS_HASH</code> (see <code>.env.example</code>) and rebuild.</p>
        )}
        <a href="#/" className="mt-6 block text-sm underline underline-offset-4 text-mist">Back to the rate card</a>
      </form>
    </div>
  );
}
