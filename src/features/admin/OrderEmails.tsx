import { useEffect, useState } from 'react';
import { useStore } from '../../lib/store';
import { getSupabase } from '../../lib/supabase';
import { Field, Panel } from './fields';

/** Connects the owner's Resend account. The key goes straight into the database's vault and is never shown again. */
export default function OrderEmails() {
  const { site } = useStore();
  const [ready, setReady] = useState<boolean | null>(null);
  const [key, setKey] = useState('');
  const [change, setChange] = useState(false);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => { void getSupabase().then(db => db.rpc('email_ready')).then(({ data }) => setReady(!!data)); }, []);

  const test = async () => {
    setBusy(true); setMsg('Sending a test…');
    const { error } = await (await getSupabase()).functions.invoke('order-alert', { body: { test: true } });
    const why = error && 'context' in error ? await (error.context as Response).json().catch(() => null) : null;
    setMsg(error ? `Not sent. ${why?.error ?? 'Try again in a minute.'}` : `Sent to ${site.contact.email}. Check spam if you don't see it.`);
    setBusy(false);
  };
  const save = async () => {
    setBusy(true); setMsg('');
    const { error } = await (await getSupabase()).rpc('set_email_key', { p_key: key.trim() });
    setBusy(false);
    if (error) { setMsg(error.message); return; }
    setKey(''); setReady(true); setChange(false);
    await test();
  };

  return (
    <Panel title="Order emails" hint={`Get an email at ${site.contact.email} the moment someone places an order.`}>
      {ready === null ? <p className="text-mist">Checking…</p> : ready && !change ? (
        <div className="flex flex-wrap items-center gap-3">
          <p className="font-medium">Connected</p>
          <button className="btn btn-ghost px-4 py-2 text-sm" disabled={busy} onClick={() => void test()}>Send a test</button>
          <button className="text-sm text-mist underline underline-offset-4" onClick={() => setChange(true)}>Change key</button>
        </div>
      ) : (
        <>
          <ol className="list-decimal space-y-1.5 pl-5 text-sm">
            <li>Open <a className="underline underline-offset-4" href="https://resend.com/signup" target="_blank" rel="noreferrer">resend.com</a> and sign up free with <strong>{site.contact.email}</strong>. It has to be that address.</li>
            <li>Go to API Keys, create one with "Sending access", and copy it.</li>
            <li>Paste it here.</li>
          </ol>
          <form className="mt-4 flex flex-wrap items-end gap-3" onSubmit={e => { e.preventDefault(); void save(); }}>
            <Field label="Resend key" type="password" autoComplete="off" className="min-w-0 flex-1 basis-56" placeholder="re_" required value={key} onChange={setKey} />
            <button className="btn btn-accent" disabled={busy}>Connect</button>
          </form>
        </>
      )}
      <p className="mt-3 min-h-5 text-sm text-mist" role="status">{msg}</p>
    </Panel>
  );
}
