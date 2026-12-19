export const CONTACT = {
  whatsappDisplay: '+234 902 366 0519',
  whatsappLink: 'https://wa.me/2349023660519',
  email: 'xenodesigns1@gmail.com',
  instagramHandle: '@xeno.dsgns',
  instagramLink: 'https://www.instagram.com/xeno.dsgns',
  portfolio: 'https://xenodesigns-agency.vercel.app',
} as const;

/** NGN per 1 USD. Used only to derive USD for custom quote prices. */
export const NGN_PER_USD = 1539.79;

export const PAYMENT_TERMS = [
  { share: 60, when: 'upfront, to begin the project' },
  { share: 40, when: 'on completion, before final files' },
] as const;

/** Picking any of these adds domain + hosting to the order (removable). */
export const WEB_SERVICE_IDS = ['single-page-no-backend', 'single-page-with-backend', 'frontend-only', 'backend-dev'];
export const HOSTING_SERVICE_ID = 'domain-hosting';
export const FREE_HOSTING_SERVICE_ID = 'free-hosting-setup';
