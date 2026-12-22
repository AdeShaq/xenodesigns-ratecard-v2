import { useState } from 'react';
import { getSupabase } from '../../lib/supabase';
import { PageTitle } from './Dashboard';
import { Field, Panel } from './fields';

export default function AccountPage({ onSignOut }: { onSignOut: () => void }) {
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState('');
  return (
    <>
      <PageTitle title="Account" intro="Yours is the only account that can edit the rate card or see orders." />
      <Panel title="Change password" className="max-w-md">
        <form className="space-y-4" onSubmit={async e => {
          e.preventDefault(); setMsg('');
          const { error } = await (await getSupabase()).auth.updateUser({ password });
          setMsg(error ? error.message : 'Password changed.');
          if (!error) setPassword('');
        }}>
          <Field label="New password (10 characters or more)" type="password" autoComplete="new-password" minLength={10} required value={password} onChange={setPassword} />
          <button className="btn btn-accent">Change password</button>
          <p className="min-h-5 text-sm text-mist" role="status">{msg}</p>
        </form>
      </Panel>
      <button className="btn btn-ghost mt-4" onClick={onSignOut}>Sign out</button>
    </>
  );
}
