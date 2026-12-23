import type { Category } from '../lib/types';

/** Starting catalog, shown until the database answers. The live one is edited at /#/admin. */
export const DEFAULT_CATALOG: Category[] = [
  {
    id: 'brand',
    track: 'design',
    title: 'Brand identity',
    intro: 'Logos and complete identity systems that make your business recognisable and consistent everywhere it appears.',
    services: [
      {
        id: 'brand-bronze-package', tier: 'bronze', name: 'Spark', priceNGN: 120000, priceUSD: 220, timeline: '7–10 working days',
        pitch: 'An original logo with the essentials around it, so a new business can launch looking credible.',
        bestFor: 'New businesses, side projects and personal brands',
        includes: ['Original logo from 2 initial concepts', 'Full-colour, black and white versions', 'Colour palette with codes for screen and print', 'Font recommendation', '2 presentation mockups', '2 rounds of revisions', 'PNG, SVG and PDF files'],
      },
      {
        id: 'brand-silver-package', tier: 'silver', name: 'Launch', priceNGN: 250000, priceUSD: 420, timeline: '2–3 weeks', featured: true,
        pitch: 'A logo system and the first materials a business needs to open its doors, online and in print.',
        bestFor: 'Small businesses preparing to launch or relaunch',
        includes: ['Primary logo, secondary logo and icon', 'Colour palette and font pairing', 'One-page brand sheet', 'Business card design', 'Letterhead design', '1 launch flyer', '3 presentation mockups', '3 rounds of revisions'],
      },
      {
        id: 'brand-gold-package', tier: 'gold', name: 'Signature', badge: 'Recommended', priceNGN: 500000, priceUSD: 800, timeline: '3–5 weeks', featured: true,
        pitch: 'A complete identity system with written guidelines, so every designer, printer and team member applies your brand the same way.',
        bestFor: 'Growing companies that need consistency across a team',
        includes: ['Everything in Launch', 'Brand guidelines document (PDF)', 'Logo usage, spacing and colour rules', 'Staff ID card design', 'Invoice template', '3 flyer or social designs in total', '5 presentation mockups', '4 rounds of revisions'],
      },
      {
        id: 'brand-diamond-package', tier: 'diamond', name: 'Flagship', priceNGN: 750000, priceUSD: 1150, timeline: '5–7 weeks',
        pitch: 'Our most complete identity, with an animated logo and a launch campaign ready to publish.',
        bestFor: 'Rebrands, funded startups and high-profile launches',
        includes: ['Everything in Signature', 'Animated logo for video and social', '7 launch designs in total', '8 presentation mockups', 'Priority scheduling', '5 rounds of revisions'],
      },
      { id: 'logo-standalone', name: 'Logo design', priceNGN: 85000, priceUSD: 180, timeline: '5–7 working days', pitch: 'One original logo, developed from your brief and refined with you.', includes: ['1 developed concept', 'Full-colour, black and white versions', '2 rounds of revisions', 'PNG, SVG and PDF files'] },
      { id: 'brand-guide', name: 'Brand guidelines', priceNGN: 150000, priceUSD: 250, timeline: '1–2 weeks', pitch: 'A clear reference document for using your existing logo, colours and type correctly.', includes: ['Logo usage and spacing rules', 'Colour codes for screen and print', 'Typography rules', 'Examples of correct and incorrect use', '2 rounds of revisions'] },
      { id: 'logo-animation', name: 'Logo animation', priceNGN: 100000, priceUSD: 150, timeline: '5–10 working days', pitch: 'A short animated version of your logo for videos, social media and presentations.', includes: ['Animation of up to 6 seconds', 'Landscape and square versions', 'MP4 file, plus a transparent version where possible', '2 rounds of revisions'] },
      { id: 'business-card', name: 'Business card design', priceNGN: 30000, priceUSD: 50, timeline: '2–3 working days', pitch: 'A double-sided business card, prepared for professional printing.', includes: ['Front and back design', 'Print-ready PDF', '2 rounds of revisions'] },
      { id: 'letterhead', name: 'Letterhead design', priceNGN: 20000, priceUSD: 35, timeline: '2–3 working days', pitch: 'A branded letterhead for official letters, proposals and contracts.', includes: ['A4 or US Letter size', 'Print-ready PDF', '2 rounds of revisions'] },
      { id: 'id-card', name: 'Staff ID card design', priceNGN: 20000, priceUSD: 35, timeline: '2–3 working days', pitch: 'A branded ID card layout your team can use for every member of staff.', includes: ['Front and back design', 'Print-ready PDF', '2 rounds of revisions'] },
      { id: 'invoice-design', name: 'Invoice template', priceNGN: 20000, priceUSD: 35, timeline: '2–3 working days', pitch: 'A branded invoice layout you can fill in for each client.', includes: ['A4 or US Letter size', 'Fillable template', '2 rounds of revisions'] },
    ],
  },
  {
    id: 'graphics',
    track: 'design',
    title: 'Graphic design',
    intro: 'Campaign, event and social media design, prepared for both screen and print.',
    services: [
      { id: 'poster', name: 'Flyer or poster design', priceNGN: [35000, 80000], priceUSD: [70, 180], timeline: '2–4 working days', pitch: 'One custom design for an event, product, music release or announcement.', includes: ['1 original design', 'Versions for social media and print', '2 rounds of revisions', 'PNG, JPG and print-ready PDF'] },
      { id: 'carousel-design', name: 'Carousel design', unit: 'per slide', priceNGN: 12000, priceUSD: 20, timeline: '3–5 working days', pitch: 'A connected set of slides for Instagram or LinkedIn. Most carousels run from 5 to 10 slides.', includes: ['Custom layout for each slide', 'Consistent style across the set', '2 rounds of revisions', 'PNG or PDF files'] },
      { id: 'social-kit', name: 'Monthly social media kit', badge: 'Best value', unit: 'per month', priceNGN: 200000, priceUSD: 350, timeline: '7–10 working days', featured: true, pitch: 'A month of on-brand posts designed together, so your page stays active and consistent.', includes: ['12 custom post designs', 'A matching story version of each', 'Planned from your content calendar', '1 round of revisions per post'] },
    ],
  },
  {
    id: 'clothing',
    track: 'design',
    title: 'Clothing design',
    intro: 'Apparel graphics, garment mockups and technical packs for clothing brands, from first idea to factory brief.',
    services: [
      { id: 'regular-mockup', name: 'Garment mockup', priceNGN: 40000, priceUSD: 45, timeline: '2–3 working days', pitch: 'Your existing artwork placed on a realistic garment for your store, pitch or pre-order campaign.', includes: ['1 garment, front and back', 'High-resolution images', '2 rounds of revisions'] },
      { id: 'regular-plus', name: 'Mockup and tech pack', priceNGN: [90000, 140000], priceUSD: [180, 280], timeline: '5–7 working days', pitch: 'A realistic mockup with the technical document your manufacturer needs to quote and sample.', includes: ['Front and back mockup', 'Technical flat drawings', 'Measurement chart by size', 'Fabric, colour, print and label details', '2 rounds of revisions'] },
      { id: 'custom-mockup', name: 'Custom garment design', priceNGN: 80000, priceUSD: 95, timeline: '3–5 working days', pitch: 'A garment designed around your idea, including cut, panels and colour, shown as a realistic mockup.', includes: ['1 original garment design', 'Front and back mockup', 'Up to 2 colour options', '2 rounds of revisions'] },
      { id: 'mockup-custom-graphic-files', name: 'Graphic, mockup and tech pack', priceNGN: [150000, 250000], priceUSD: [280, 450], timeline: '7–10 working days', featured: true, pitch: 'An original graphic, applied to a garment and documented for production.', includes: ['1 original apparel graphic', 'Front and back mockup', 'Tech pack with print placement and sizes', 'Print-ready artwork', '2 rounds of revisions'] },
      {
        id: 'custom-plus', name: 'Complete garment development', badge: 'Production ready', priceNGN: [280000, 550000], priceUSD: [500, 1000], timeline: '3–4 weeks',
        pitch: 'A garment designed from the ground up and fully documented for sampling and production.',
        includes: ['Original garment design', 'Front, back and detail mockups', 'Full tech pack with construction notes', 'Up to 3 colour options', '1 tech pack update after your first sample', '3 rounds of revisions'],
        options: [{ id: 'custom-graphic-option', label: 'Add an original graphic', priceAdjustmentNGN: [40000, 80000], priceAdjustmentUSD: [70, 140] }],
      },
    ],
  },
  {
    id: 'web',
    track: 'dev',
    title: 'Websites',
    intro: 'Custom-built websites and web applications that load fast, work on every screen and are easy to use.',
    services: [
      { id: 'single-page-no-backend', name: 'One-page website', priceNGN: [150000, 350000], priceUSD: [300, 750], timeline: '1–2 weeks', featured: true, pitch: 'A focused single page that presents your offer and turns visitors into enquiries.', includes: ['Custom design, not a template', 'Up to 7 sections', 'Mobile, tablet and desktop layouts', 'WhatsApp and email contact', 'Basic search engine setup', '2 rounds of revisions'] },
      { id: 'single-page-with-backend', name: 'One-page website with backend', priceNGN: [350000, 700000], priceUSD: [700, 1500], timeline: '3–4 weeks', pitch: 'A single page that also collects and stores information, such as bookings, sign-ups or orders.', includes: ['Everything in the one-page website', 'Database and secure form handling', 'Private page to view submissions', 'Email notifications', '2 rounds of revisions'] },
      { id: 'frontend-only', name: 'Multi-page website', badge: 'Recommended', priceNGN: [450000, 1200000], priceUSD: [950, 2600], timeline: '4–8 weeks', featured: true, pitch: 'A complete website designed and built around your business, your customers and your goals.', includes: ['4 to 8 custom-designed pages', 'Mobile, tablet and desktop layouts', 'Contact and enquiry forms', 'Basic search engine setup', 'Speed and accessibility checks', '3 rounds of revisions'] },
      { id: 'backend-dev', name: 'Web application development', priceNGN: [1500000, 5000000], priceUSD: [2800, 9000], timeline: '8–12 weeks', pitch: 'A working first version of your platform, with accounts, a database and the features your users need.', includes: ['Written scope before work begins', 'User accounts and permissions', 'Database and API', 'Admin dashboard', 'Payment integration where needed', 'Testing and launch support'] },
      { id: 'ui-ux', name: 'UI/UX design', unit: 'per screen', priceNGN: [45000, 90000], priceUSD: [100, 250], timeline: '3–5 working days', pitch: 'Interface design for websites and apps, tested as a clickable prototype before development.', includes: ['Layout and visual design', 'Mobile and desktop versions', 'Clickable Figma prototype', '2 rounds of revisions'] },
      { id: 'domain-hosting', name: 'Domain and hosting setup', priceNGN: [80000, 150000], priceUSD: [70, 140], timeline: '1–3 working days', pitch: 'Your own web address and hosting, connected and secured for the first year.', includes: ['Domain registered in your name', 'Hosting setup and SSL certificate', 'First year of standard domain and hosting fees'] },
      { id: 'free-hosting-setup', name: 'Free hosting setup', priceNGN: 0, priceUSD: 0, timeline: '1 working day', pitch: 'Your website published on a free address, such as yourname.vercel.app, when we build it.', includes: ['Setup and publishing', 'SSL certificate', 'Can move to your own domain later'] },
    ],
  },
];
