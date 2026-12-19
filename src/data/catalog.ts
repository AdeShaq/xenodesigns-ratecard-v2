import type { Category } from '../lib/types';

/**
 * Default catalog. Bump CATALOG_VERSION whenever prices or services change:
 * browsers holding an older admin-edited copy will be told a newer default exists.
 */
export const CATALOG_VERSION = '2026.12';

/** Lines starting with `*` are rendered as the timeline footnote. */
export const DEFAULT_CATALOG: Category[] = [
  {
    category: 'Graphics Design',
    services: [
      {
        id: 'poster',
        description: 'Poster/Flyer Design',
        shortDescription: 'Eye-catching posters or flyers for events or promotions.',
        priceNGN: [15000, 50000],
        priceUSD: [10, 33],
      },
      {
        id: 'carousel-design',
        description: 'Carousel Design (Per Page)',
        shortDescription: 'Engaging multi-slide designs for social media feeds.',
        priceNGN: 15000,
        priceUSD: 10,
      },
    ],
  },
  {
    category: 'Brand Identity',
    services: [
      {
        id: 'brand-diamond-package',
        description: 'Diamond Package',
        shortDescription: 'Company Logo Design\nLogo Intro (Video)\n7+ Photorealistic Mockups\nBrand Guide Book (PDF)\nBusiness Card Design\nLetter Head Design\nID Card Design\nInvoice Design\n7 E-Flyer Designs\nUnlimited Revision Rounds\n*Timeline Max. 2 Weeks (14 days)*',
        priceNGN: 600000,
        priceUSD: 390,
        tier: 'diamond',
      },
      {
        id: 'brand-gold-package',
        description: 'Gold Package',
        shortDescription: 'Company Logo Design\n5 Premium Mockups\nBrand Guide Book (PDF)\nBusiness Card Design\nLetter Head Design\nID Card Design\nInvoice Design\n3 E-Flyer Designs\n5 Revision Rounds\n*Timeline Max. 1 Week (7 days)*',
        priceNGN: 300000,
        priceUSD: 195,
        tier: 'gold',
      },
      {
        id: 'brand-silver-package',
        description: 'Silver Package',
        shortDescription: 'Company Logo Design\n3 Standard Mockups\nBusiness Card Design\nLetter Head Design\n1 E-Flyer Design\n3 Revision Rounds\n*Timeline Max. 5 days*',
        priceNGN: 80000,
        priceUSD: 52,
        tier: 'silver',
      },
      {
        id: 'brand-bronze-package',
        description: 'Bronze Package',
        shortDescription: 'Company Logo Design\n2 Basic Mockups\n2 Revision Rounds\n*Timeline Max. 3 days*',
        priceNGN: 50000,
        priceUSD: 33,
        tier: 'bronze',
      },
      {
        id: 'logo-standalone',
        description: 'Logo Design (Standalone)',
        shortDescription: 'A unique, professional logo concept for your brand.',
        priceNGN: 35000,
        priceUSD: 23,
      },
      {
        id: 'business-card',
        description: 'Business Card Design',
        shortDescription: 'A custom, print-ready business card design.',
        priceNGN: 15000,
        priceUSD: 10,
      },
      {
        id: 'letterhead',
        description: 'Letterhead Design',
        shortDescription: 'Professional letterhead for official documents.',
        priceNGN: 15000,
        priceUSD: 10,
      },
      {
        id: 'brand-guide',
        description: 'Brand Guide Book',
        shortDescription: 'A comprehensive PDF outlining your brand\'s visual identity.',
        priceNGN: 100000,
        priceUSD: 65,
      },
    ],
  },
  {
    category: 'Clothing Design',
    services: [
      {
        id: 'custom-plus',
        description: 'Custom Mockup + Files + TechPack',
        shortDescription: 'The complete custom package with all production files.',
        priceNGN: [150000, 350000],
        priceUSD: [98, 228],
        options: [
          {
            id: 'custom-graphic-option',
            label: 'Include custom graphic',
            priceAdjustmentNGN: [25000, 60000],
            priceAdjustmentUSD: [16.23, 40.00],
          },
        ],
      },
      {
        id: 'custom-mockup',
        description: 'Custom Mockup Only',
        shortDescription: 'A unique, from-scratch mockup tailored to your vision.',
        priceNGN: 50000,
        priceUSD: 33,
      },
      {
        id: 'mockup-custom-graphic-files',
        description: 'Regular Mockup + Custom Graphic + TechPack + Files',
        shortDescription: 'A mockup featuring a new custom graphic, plus all source files.',
        priceNGN: [65000, 85000],
        priceUSD: [43, 56],
      },
      {
        id: 'regular-plus',
        description: 'Regular + TechPack',
        shortDescription: 'Mockup plus the technical pack needed for production.',
        priceNGN: [45000, 60000],
        priceUSD: [29, 39],
      },
      {
        id: 'regular-mockup',
        description: 'Regular (1 Design Mockup)',
        shortDescription: 'A single, high-quality mockup using your own provided graphic/design.',
        priceNGN: 35000,
        priceUSD: 23,
      },
    ],
  },
  {
    category: 'Web Design & Dev',
    services: [
       {
        id: 'ui-ux',
        description: 'UI/UX Design (Per Page)',
        shortDescription: 'Crafting intuitive and beautiful user interfaces and experiences for your web project.',
        priceNGN: [50000, 70000],
        priceUSD: [33, 46],
      },
      {
        id: 'single-page-no-backend',
        description: 'Single Page (No Backend)',
        shortDescription: 'A beautiful, responsive one-page website. (Frontend only)',
        priceNGN: [60000, 100000],
        priceUSD: [39, 65],
      },
      {
        id: 'single-page-with-backend',
        description: 'Single Page (With Backend)',
        shortDescription: 'A one-page site with database and server-side functionality.',
        priceNGN: [150000, 300000],
        priceUSD: [98, 195],
      },
      {
        id: 'frontend-only',
        description: 'Website (Frontend Only)',
        shortDescription: 'Multi-page responsive website with a stunning user interface, (min 4 pages).',
        priceNGN: [200000, 500000],
        priceUSD: [130, 325],
      },
      {
        id: 'backend-dev',
        description: '+ Backend Development',
        shortDescription: 'Robust server-side logic, databases, and APIs for your website.',
        priceNGN: [500000, 1000000],
        priceUSD: [325, 650],
      },
      {
        id: 'domain-hosting',
        description: 'Custom Domain & Hosting Setup',
        shortDescription: 'Reliable hosting and custom domain registration. Price varies by provider and duration (starts from ₦50,000).',
        priceNGN: 50000,
        priceUSD: 33,
      },
      {
        id: 'free-hosting-setup',
        description: 'Free Hosting Setup',
        shortDescription: 'Deployment on platforms like Vercel, Netlify, or GitHub Pages. Note: uses non-custom domains (e.g., your-site.vercel.app).',
        priceNGN: 0,
        priceUSD: 0,
      },
    ],
  },
];