import { useStore } from '../../lib/store';
import PageHeader from './PageHeader';

export default function TermsPage() {
  const { site } = useStore();
  const { terms, contact } = site;
  const list = (items: { title: string; text: string }[], from = 0) => items.map((s, i) => (
    <section key={i}>
      <h3 className="text-xl font-semibold">{from + i + 1}. {s.title}</h3>
      <p className="mt-2 whitespace-pre-line leading-relaxed text-snow/85">{s.text}</p>
    </section>
  ));
  return (
    <>
      <PageHeader title="Terms and privacy" intro={terms.intro} />
      <div className="mx-auto max-w-7xl px-5 pt-10 sm:px-8">
        <div className="card max-w-3xl space-y-8 p-6 sm:p-10">
          <p className="text-mist">Last updated {terms.updated}</p>
          <h2 className="display text-3xl">Terms of service</h2>
          {list(terms.sections)}
          <h2 className="display border-t border-line pt-8 text-3xl">Privacy</h2>
          {list(terms.privacy)}
          <p className="border-t border-line pt-6">Questions? <a className="underline underline-offset-4" href={`mailto:${contact.email}`}>{contact.email}</a> or WhatsApp {contact.whatsappDisplay}.</p>
        </div>
      </div>
    </>
  );
}
