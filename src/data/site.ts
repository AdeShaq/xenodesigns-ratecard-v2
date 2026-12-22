/** All page text the owner can edit. These are the defaults shown until the database answers. */
export interface SiteContent {
  hero: { badge: string; headline: string[]; intro: string; delivery: string };
  steps: { title: string; text: string }[];
  /** The question every visitor answers first, and the page behind each door. */
  gate: { heading: string; intro: string; skip: string };
  tracks: Record<'design' | 'dev', { name: string; door: string; heading: string; intro: string }>;
  picks: { heading: string; intro: string };
  overview: { heading: string; intro: string };
  faq: { q: string; a: string }[];
  cta: { heading: string; text: string };
  contact: {
    whatsappDisplay: string;
    whatsappLink: string;
    email: string;
    instagramLink: string;
    portfolio: string;
  };
  payment: { share: number; when: string }[];
  invoice: { tagline: string; note: string; thanks: string };
  /** Naira per 1 US dollar. Every dollar figure is worked out from this. */
  ngnPerUsd: number;
}

export const DEFAULT_SITE: SiteContent = {
  hero: {
    badge: 'Every price listed. No "DM for price".',
    headline: ['Look like the', 'brand you are', 'becoming.'],
    intro: 'Logos, full identities, clothing designs and websites from XENODESIGNS. Every price is right here. Build your order, see the total, and get your invoice in under a minute.',
    delivery: '3–14 days',
  },
  steps: [
    { title: 'Pick what you need', text: 'Add a package or single pieces. Your total updates as you go, in naira and dollars.' },
    { title: 'Tell us the details', text: 'Leave a note on anything specific. Items with notes get priced with you, never guessed.' },
    { title: 'Send your invoice', text: 'Get a PDF or image in one tap and send it to us on WhatsApp. We confirm and start.' },
  ],
  gate: {
    heading: 'What are you here for?',
    intro: 'Pick a door and we will take you straight to the services and packages that fit.',
    skip: 'Just looking around',
  },
  tracks: {
    design: {
      name: 'Design',
      door: 'Logos, brand identity, flyers, social posts and clothing.',
      heading: 'Design that makes people take you seriously.',
      intro: 'Start with a recommended pick, or choose the kind of design you need.',
    },
    dev: {
      name: 'Development',
      door: 'Websites, landing pages, backends and hosting.',
      heading: 'Websites that bring you customers.',
      intro: 'Pick what you need. Add it to your order and see your estimate straight away.',
    },
  },
  picks: {
    heading: 'Most picked and recommended',
    intro: 'Not sure where to start? These are the ones we point most people to.',
  },
  overview: {
    heading: 'Everything we do, in its own place.',
    intro: 'Open a page to see what is included, how long it takes and what it is likely to cost.',
  },
  faq: [
    { q: 'Are these prices final?', a: 'They are our real starting prices. Where you see a range, the final figure depends on scope, and we agree it with you before any work starts. Nothing is added later without your okay.' },
    { q: 'How does payment work?', a: '60% to start and 40% when the work is done, before final files are handed over.' },
    { q: 'What files do I get?', a: 'Everything you need to use your brand anywhere: PNG and SVG for the web, PDF for print, and source files where the package includes them. You own the final designs.' },
    { q: "What if I don't like the first draft?", a: 'Every package includes rounds of changes, and Flagship has unlimited. We start from your references, so first drafts usually land close.' },
    { q: "Can you do something that isn't listed?", a: 'Yes. Add the nearest service and leave a note, or message us. Items with notes are priced with you directly.' },
    { q: 'How fast can you start?', a: 'As soon as the deposit and your brief are in. Timelines on each package count from the day we receive your brief.' },
  ],
  cta: {
    heading: 'Your next customer is judging your brand right now.',
    text: 'Pick a package today and have it in hand within two weeks.',
  },
  contact: {
    whatsappDisplay: '+234 902 366 0519',
    whatsappLink: 'https://wa.me/2349023660519',
    email: 'xenodesigns1@gmail.com',
    instagramLink: 'https://www.instagram.com/xeno.dsgns',
    portfolio: 'https://xenodesigns-agency.vercel.app',
  },
  payment: [
    { share: 60, when: 'upfront, to begin the project' },
    { share: 40, when: 'on completion, before final files' },
  ],
  invoice: {
    tagline: 'Design and development studio',
    note: 'This is an estimate. We confirm the final price after a short consultation. Third-party costs such as domains or stock assets may be extra.',
    thanks: 'Thank you for choosing XENODESIGNS.',
  },
  ngnPerUsd: 1539.79,
};

/** Picking any of these prompts for hosting in the order. */
export const WEB_SERVICE_IDS = ['single-page-no-backend', 'single-page-with-backend', 'frontend-only', 'backend-dev'];
export const HOSTING_SERVICE_ID = 'domain-hosting';
export const FREE_HOSTING_SERVICE_ID = 'free-hosting-setup';
