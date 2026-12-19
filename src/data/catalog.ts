import type { Category } from '../lib/types';

/**
 * Default catalog. Bump CATALOG_VERSION whenever prices or services change:
 * browsers holding an older admin-edited copy are told a newer default exists.
 */
export const CATALOG_VERSION = '2026.12-b';

export const DEFAULT_CATALOG: Category[] = [
  {
    id: 'brand',
    title: 'Brand identity',
    intro: 'Your brand is the first thing people judge. Pick the level of polish that matches where you are going, not just where you are.',
    layout: 'stack',
    services: [
      {
        id: 'brand-bronze-package',
        tier: 'bronze',
        name: 'Spark',
        pitch: 'A clean, original logo so you can stop using a placeholder and start posting with confidence.',
        bestFor: 'New pages, side businesses and anyone testing an idea',
        includes: ['Original logo design', 'Colour palette', '2 realistic mockups', 'PNG, SVG and PDF files', '2 rounds of changes'],
        timeline: '3 days',
        priceNGN: 60000,
      },
      {
        id: 'brand-silver-package',
        tier: 'silver',
        name: 'Launch',
        pitch: 'Look established from day one, online and on paper, with the pieces you will hand out first.',
        bestFor: 'Small businesses opening their doors or going online',
        includes: ['Logo with alternate versions', 'Colour and font pairing', '3 realistic mockups', 'Business card design', 'Letterhead design', '1 launch flyer', '3 rounds of changes'],
        timeline: '5 days',
        priceNGN: 110000,
      },
      {
        id: 'brand-gold-package',
        tier: 'gold',
        name: 'Signature',
        badge: 'Most chosen',
        pitch: 'A complete identity with a guide book, so every flyer, invoice and post looks like it came from the same company.',
        bestFor: 'Growing teams that need everyone using the brand the same way',
        includes: ['Full logo suite', 'Brand guide book (PDF)', '5 premium mockups', 'Business card and letterhead', 'Staff ID card', 'Invoice template', '3 social flyers', '5 rounds of changes'],
        timeline: '7 days',
        priceNGN: 300000,
      },
      {
        id: 'brand-diamond-package',
        tier: 'diamond',
        name: 'Flagship',
        pitch: 'Everything in Signature, plus your logo in motion and enough launch content to own your first month.',
        bestFor: 'Launches, rebrands and companies pitching to investors or big clients',
        includes: ['Everything in Signature', 'Animated logo intro (video)', '7+ photorealistic mockups', '7 social flyers', 'Unlimited rounds of changes', 'Priority turnaround'],
        timeline: '14 days',
        priceNGN: 600000,
      },
      { id: 'logo-standalone', name: 'Logo design', pitch: 'One original logo concept, refined with you and delivered in every format you need.', includes: ['PNG, SVG and PDF', '2 rounds of changes'], priceNGN: 45000 },
      { id: 'brand-guide', name: 'Brand guide book', pitch: 'A PDF rulebook for your logo, colours and type, so anyone can design for you without guessing.', priceNGN: 100000 },
      { id: 'logo-animation', name: 'Logo animation', pitch: 'A short animated intro for your videos, reels and presentations.', priceNGN: 80000 },
      { id: 'business-card', name: 'Business card', pitch: 'A print-ready card, front and back, that people keep.', priceNGN: 15000 },
      { id: 'letterhead', name: 'Letterhead', pitch: 'An official letterhead for quotes, letters and contracts.', priceNGN: 15000 },
      { id: 'id-card', name: 'Staff ID card', pitch: 'A branded ID card template for your team.', priceNGN: 15000 },
      { id: 'invoice-design', name: 'Invoice template', pitch: 'An editable invoice that makes getting paid look professional.', priceNGN: 15000 },
    ],
  },
  {
    id: 'graphics',
    title: 'Graphic design',
    intro: 'Scroll-stopping visuals for your feed, your events and your promotions.',
    layout: 'grid',
    services: [
      { id: 'poster', name: 'Flyer or poster', pitch: 'One striking design for an event, sale or announcement, sized for print and social.', priceNGN: [20000, 50000] },
      { id: 'carousel-design', name: 'Carousel slide', unit: 'per slide', pitch: 'Swipeable slides that teach, sell or tell a story, designed as one set.', priceNGN: 15000 },
      { id: 'social-kit', name: 'Monthly social kit', badge: 'Best value', pitch: '12 on-brand posts for the month, planned around your content, so your page never goes quiet.', includes: ['12 post designs', 'Matching story versions', '1 round of changes per post'], priceNGN: 150000 },
    ],
  },
  {
    id: 'clothing',
    title: 'Clothing design',
    intro: 'From a quick mockup to a factory-ready tech pack. Show it, sell it, then make it.',
    layout: 'grid',
    services: [
      { id: 'regular-mockup', name: 'Mockup', pitch: 'Your existing artwork on a realistic garment, ready to post or pitch.', priceNGN: 35000 },
      { id: 'regular-plus', name: 'Mockup + tech pack', pitch: 'A mockup plus the measurements and specs a manufacturer needs to quote you.', priceNGN: [45000, 60000] },
      { id: 'custom-mockup', name: 'Custom mockup', pitch: 'A garment designed from scratch around your idea, not a template.', priceNGN: 50000 },
      { id: 'mockup-custom-graphic-files', name: 'New graphic + tech pack', pitch: 'We design the graphic, put it on the garment and hand over every production file.', priceNGN: [65000, 85000] },
      {
        id: 'custom-plus',
        name: 'Full custom collection piece',
        badge: 'Production ready',
        pitch: 'A from-scratch garment with mockup, tech pack and all source files. Hand it to a factory and go.',
        priceNGN: [150000, 350000],
        options: [{ id: 'custom-graphic-option', label: 'Add a custom graphic', priceAdjustmentNGN: [25000, 60000] }],
      },
    ],
  },
  {
    id: 'web',
    title: 'Websites',
    intro: 'Fast, responsive sites that make you easy to find, easy to trust and easy to pay.',
    layout: 'grid',
    services: [
      { id: 'single-page-no-backend', name: 'One-page site', pitch: 'A sharp single page that explains what you do and gets people to contact you.', timeline: '5–7 days', priceNGN: [60000, 100000] },
      { id: 'single-page-with-backend', name: 'One-page site with backend', pitch: 'A single page that stores data: sign-ups, bookings or orders.', priceNGN: [150000, 300000] },
      { id: 'frontend-only', name: 'Multi-page website', badge: 'Most chosen', pitch: 'A full website of four pages or more, designed and built around your business.', timeline: '2–4 weeks', priceNGN: [200000, 500000] },
      { id: 'backend-dev', name: 'Backend and database', pitch: 'Accounts, dashboards, payments and APIs added to your website.', priceNGN: [500000, 1000000] },
      { id: 'ui-ux', name: 'UI/UX design', unit: 'per page', pitch: 'Screens designed and prototyped before a line of code, so you can see it first.', priceNGN: [50000, 70000] },
      { id: 'domain-hosting', name: 'Custom domain + hosting', pitch: 'Your own .com or .ng, set up and live. Final cost depends on provider and term.', priceNGN: 50000 },
      { id: 'free-hosting-setup', name: 'Free hosting setup', pitch: 'Live on a free address like yourname.vercel.app. Upgrade to a custom domain anytime.', priceNGN: 0 },
    ],
  },
];
