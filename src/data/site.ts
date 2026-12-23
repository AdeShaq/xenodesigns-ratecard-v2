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
  /** Real quotes from clients. `section` is a category id, or empty for anywhere. */
  reviews: { name: string; role: string; quote: string; section: string }[];
  work: { title: string; kind: string; image: string; link: string; section: string }[];
  proof: { workHeading: string; reviewsHeading: string };
  /** `updated` is stored with each order, so it is always clear which version a client accepted. */
  terms: { updated: string; intro: string; sections: { title: string; text: string }[]; privacy: { title: string; text: string }[] };
  /** Naira per 1 US dollar. Only used for services without their own dollar price. */
  ngnPerUsd: number;
}

export const DEFAULT_SITE: SiteContent = {
  hero: {
    badge: 'Clear estimates for every service',
    headline: ['Look like the', 'brand you are', 'becoming.'],
    intro: 'XENODESIGNS is a design and development studio working with clients worldwide on brand identity, graphics, clothing, websites and mobile apps. Choose what you need and see your estimate straight away.',
    delivery: '1–8 weeks',
  },
  steps: [
    { title: 'Choose your services', text: 'Add a package or individual services. Your estimate updates as you go.' },
    { title: 'Share your details', text: 'Tell us about the project and add notes where something is specific. We price those items with you.' },
    { title: 'Send your order', text: 'Send your estimate by WhatsApp or email. We confirm the scope, final price and start date in writing.' },
  ],
  gate: {
    heading: 'What are you here for?',
    intro: 'Choose a side to see the services and packages that fit your project.',
    skip: 'Just looking around',
  },
  tracks: {
    design: {
      name: 'Design',
      door: 'Brand identity, graphics, social media and clothing design.',
      heading: 'Design that earns trust at first sight.',
      intro: 'Brand identity, graphics and clothing design, each with clear deliverables and timelines.',
    },
    dev: {
      name: 'Development',
      door: 'Websites, mobile apps, web applications and UI/UX design.',
      heading: 'Websites and apps built around your business.',
      intro: 'From a single page to a finished mobile app, designed and developed by one studio.',
    },
  },
  picks: {
    heading: 'Recommended places to start',
    intro: 'Not sure what you need? These suit most projects.',
  },
  overview: {
    heading: 'Our services',
    intro: 'See what each service includes, how long it takes and what it is likely to cost.',
  },
  faq: [
    { q: 'Are these prices final?', a: 'They are estimates. The final price depends on scope, and we agree it with you in writing before any work starts. Nothing is added later without your okay.' },
    { q: 'How does payment work?', a: '60% to start and 40% when the work is approved, before the final files or live site are handed over.' },
    { q: 'What files do I get?', a: 'Once the balance is paid you get the finished, ready-to-use files listed in your package. Editable source files, working files and website source code are not included. If you need them, ask before we start: it is agreed in writing and may cost extra.' },
    { q: 'Who owns the work?', a: 'You own the final approved design once it is paid for in full. We stay its creator, so we may show it in our portfolio, on social media and when pitching for other work. If your project has to stay private, tell us before we start and we will agree that in writing.' },
    { q: "What if I don't like the first draft?", a: 'Every service lists its rounds of revisions. A round is one set of changes sent together, within the brief we agreed. A new direction or extra items are quoted separately.' },
    { q: "Can you do something that isn't listed?", a: 'Yes. Add the nearest service and leave a note, or message us. Items with notes are priced with you directly.' },
    { q: 'What does a mobile app cost to run?', a: 'Apple and Google charge their own developer account fees, and some apps need paid services such as hosting or SMS. Those are paid by you, in your own accounts, and we list them before we start.' },
    { q: 'How long does a project take?', a: 'Each service shows an estimated timeframe, counted from the day we have your deposit and full brief. Waiting for feedback or content adds to it. If you have a fixed date, tell us before we start.' },
    { q: 'Do you work with clients outside Nigeria?', a: 'Yes. We work remotely with clients anywhere. Clients based in Nigeria see our naira prices and everyone else sees our international prices in US dollars. We agree the payment method with you before work starts.' },
  ],
  cta: {
    heading: 'Ready to start your project?',
    text: 'Choose what you need and get your estimate in under a minute.',
  },
  contact: {
    whatsappDisplay: '+234 902 366 0519',
    whatsappLink: 'https://wa.me/2349023660519',
    email: 'xenodesigns1@gmail.com',
    instagramLink: 'https://www.instagram.com/xeno.dsgns',
    portfolio: 'https://xenodesigns-portfolio.vercel.app/',
  },
  payment: [
    { share: 60, when: 'upfront, to begin the project' },
    { share: 40, when: 'on completion, before final files' },
  ],
  invoice: {
    tagline: 'Design and development studio',
    note: 'This is an estimate, not a contract or a bill. We confirm the final price in writing before work starts. Third-party costs such as domains or stock assets may be extra. Our terms apply.',
    thanks: 'Thank you for choosing XENODESIGNS.',
  },
  reviews: [
    { name: "Ms. Vida", role: "Host of FujiVibe", section: "graphics", quote: "Working with Xeno on the FujiVibe flyers was easy from start to finish. He understood what my team had in mind straight away, and the back-and-forth was smooth. The final flyers came out better than we expected: professional, and exactly the vibe we wanted for the party. A real pleasure to work with." },
    { name: "David", role: "Deevah, corporate wear", section: "clothing", quote: "I was just starting my clothing brand and needed a designer who could understand my vision and bring it to life. Reaching out to Xeno was the right call. The detail and quality blew me away, and what really made the difference was how clear everything was: my manufacturer followed the designs exactly, so the final pieces came out right. We'll definitely be working together again." },
    { name: "Mosimiloluwa Asaolu", role: "Host, Aspire 360", section: "brand", quote: "For our three-day career event at the university, I needed someone to design all the packaging: gift bags, certificates, jotters and pamphlets. Shadrach made the whole process easy. Everything looked clean and consistent and gave the event a polished, professional feel. It took a huge weight off my shoulders. Thank you, Xeno!" },
    { name: "Ewyse", role: "Afrobeats artist, Ibinabo", section: "graphics", quote: "When I needed a cover for my single, I went with Xeno, and he nailed the vibe I was going for. He was patient while we tweaked the design, and the final cover was exactly what the track needed. It looks expensive. I'm definitely working with him again." },
    { name: "Oso", role: "REP, fashion brand", section: "clothing", quote: "His designs captured exactly the style we were after, and his quick turnaround kept our production deadlines stress-free. He understands what a fashion brand needs. Highly recommend." },
    { name: "Ms. Daniella", role: "Kingdom Wealth Forum", section: "graphics", quote: "Someone who'd seen Shadrach's work on social media told me I had to try him for our event materials, and I'm glad I did. He designed all our posters and flyers, and they were a real upgrade: professional, clear, and they helped us pull a crowd. No regrets at all." },
    { name: "Dapo", role: "UNL, fashion brand", section: "clothing", quote: "I needed designs that understood Nigerian street culture but still felt globally polished, and Shadrach delivered. He's sharp, explains his thinking clearly, and the mockups and graphics lifted the whole brand. If you want design that speaks to the culture, he's your guy." },
  ],
  work: [
    { title: "Ibinabo", kind: "Single cover", section: "graphics", link: '', image: "https://res.cloudinary.com/dta4rqdyc/image/upload/f_auto,q_auto,c_limit,w_900/v1758829744/IBINABO_igzdcf.png" },
    { title: "REP", kind: "Jersey design", section: "clothing", link: '', image: "https://res.cloudinary.com/dta4rqdyc/image/upload/f_auto,q_auto,c_limit,w_900/v1758898318/MAIN_VLUE_FRONT_bvoew2.png" },
    { title: "Attenda", kind: "University timetable app for iPhone and Android", section: "apps", link: "https://xenodesigns-portfolio.vercel.app/development/attenda", image: "/work/eduapp.webp" },
    { title: "Aspire 360", kind: "Event packaging", section: "brand", link: '', image: "https://res.cloudinary.com/dta4rqdyc/image/upload/f_auto,q_auto,c_limit,w_900/v1758830185/BAG-1_jgqkw7.png" },
    { title: "Drug Consult", kind: "Pharmacy store demo", section: "web", link: '', image: "/work/drug-consult.webp" },
    { title: "xLock", kind: "Daily discipline app for Android", section: "apps", link: "https://xenodesigns-portfolio.vercel.app/development/xlock", image: "/work/xlock.webp" },
    { title: "Radiant", kind: "Church convention poster", section: "graphics", link: '', image: "https://res.cloudinary.com/dta4rqdyc/image/upload/f_auto,q_auto,c_limit,w_900/v1758829879/radiant_gtlhrz.png" },
    { title: "Enigma", kind: "Streetwear graphic", section: "clothing", link: '', image: "https://res.cloudinary.com/dta4rqdyc/image/upload/f_auto,q_auto,c_limit,w_900/v1758830686/enigma_j9cvh8.png" },
    { title: "Nife", kind: "Portfolio website", section: "web", link: '', image: "/work/nife.webp" },
    { title: "30 Days of Glory", kind: "Church poster", section: "graphics", link: '', image: "https://res.cloudinary.com/dta4rqdyc/image/upload/f_auto,q_auto,c_limit,w_900/v1758829630/AD1-copy_ja33md.png" },
    { title: "Deevah", kind: "Polo tech pack", section: "clothing", link: '', image: "https://res.cloudinary.com/dta4rqdyc/image/upload/f_auto,q_auto,c_limit,w_900/v1758830467/DEEVAH-2_ctg6tq.png" },
    { title: "FujiVibe", kind: "Party flyer", section: "graphics", link: '', image: "https://res.cloudinary.com/dta4rqdyc/image/upload/f_auto,q_auto,c_limit,w_900/v1758829250/FJV1-main4_tv9f0r.png" },
  ],
  proof: { workHeading: 'Work we have done', reviewsHeading: 'What clients say' },
  terms: {
    updated: '23 December 2026',
    intro: 'Plain rules that keep both of us safe. Please read them before you order.',
    sections: [
      { title: "Who we are and what this covers", text: "These terms are between you, the client, and Shadrach Adejare trading as XENODESIGNS (\"we\", \"us\"), based in Lagos, Nigeria. They apply to every service on this site and to any other work we agree to do for you. If we both sign a separate agreement for a project, that agreement wins where the two differ." },
      { title: "Estimates and orders", text: "Prices on this site are estimates. Sending an order or getting an invoice from this site does not create a contract and does not oblige either of us to go ahead. Work is agreed only when we confirm the scope and final price with you in writing (WhatsApp and email count) and your deposit has been received. We may decline any order. Naira prices are for clients based in Nigeria; everyone else is quoted from our international prices in US dollars. If the country given on an order is wrong, we may correct the estimate before work is agreed." },
      { title: "Payment", text: "The deposit and balance shown on your invoice apply unless we agree otherwise in writing. The balance is due when you approve the work and before we hand over final files or put a site live on your domain. Third-party costs such as domains, hosting, fonts, stock images and printing are yours. If a payment is late we may pause work, withhold files or take unpaid work offline until it is settled." },
      { title: "What we need from you", text: "You agree to give us a clear brief, content and feedback on time, and to name one person who can approve the work. You confirm that you have the right to use everything you give us, including logos, photos, text, names and faces, and you will cover us for any claim that arises because you did not. Check every proof carefully: once you approve it, spelling, prices, dates, sizes and other details in it are your responsibility, including after printing or production." },
      { title: "Changes and extra work", text: "Your package includes the rounds of changes listed. A round is one set of changes sent together. Revisions are changes within the agreed brief. A new direction, new items or changes after approval are extra work, quoted before we do it." },
      { title: "Timelines and approval", text: "Delivery times are estimates counted from the day we have both your deposit and full brief. Late content or feedback moves the date. If we do not hear from you for 14 days we may pause the project, and after 60 days we may close it and charge for the work done. If you use the work, or do not reply within 7 days of us sending the final version and reminding you, it counts as approved." },
      { title: "Files and handover", text: "After full payment you receive the finished, ready-to-use files listed in your package. Editable source files, working files, unused ideas and website source code are not included. We hand them over only if you ask and we agree to it in writing, and we may charge for it. Keep your own copies: we are not required to store files after handover." },
      { title: "Who owns the work", text: "Until you have paid in full, all rights in the work stay with us and you may not use it. Once you have paid in full, we assign to you the rights in the final design you approved, for the use it was made for. We keep the rights in everything else: drafts and unused concepts, source and working files, and our own tools, templates, methods and reusable code, which you may use only as part of the finished work. Fonts, stock and open-source items stay under their own licences. This section is our written agreement on copyright for every project." },
      { title: "Our right to show the work", text: "We remain the creator of the work. You give us permanent, free permission to show and describe it, with your name and logo, in our portfolio, CV, website, social media, case studies, competitions and pitches, once it is public or 30 days after handover, whichever comes first. This continues after you own the design and after our work together ends. We will not share your confidential information. If a project must stay private, tell us before we start: it applies only if we agree to it in writing." },
      { title: "Websites and code", text: "After launch we fix faults in what we built, free, for 14 days. That does not cover new features, changes made by you or others, or problems caused by hosting, plugins or outside services. After that, maintenance is separate. You are responsible for your content, your legal pages, your passwords and renewing your domain and hosting. No website is free of downtime or fully secure, and we do not promise rankings, sales or other results." },
      { title: "Originality and trademarks", text: "We create original work and do not knowingly copy anyone. We do not carry out trademark searches or registration. Before you rely on a name or logo, have it checked and registered yourself." },
      { title: "Cancelling and refunds", text: "You may cancel at any time by telling us in writing. You pay for the work done up to that point, and the deposit counts towards it. If the work done is worth less than your deposit, we refund the difference. If we cancel for a reason that is not your fault, we refund the part of your payment that covers work not done. Money already spent on third parties for you is not refundable. We may stop work and keep payment for work done if you ask for something unlawful, abuse us, or seriously break these terms." },
      { title: "Limits on what we are responsible for", text: "We do our work with reasonable skill and care. We are not responsible for indirect losses such as lost profit, sales, data or reputation, or for delays outside our control, such as power, internet or third-party failures and illness. The most we will pay for any claim is the amount you paid us for that project. Nothing in these terms removes rights that Nigerian law does not allow to be removed, including your rights as a consumer." },
      { title: "If something goes wrong", text: "Tell us first and give us 14 days to put it right. If we cannot agree, we will both try mediation in Lagos before going to court. Nigerian law applies, and the courts of Lagos State will hear any dispute." },
      { title: "Changes to these terms", text: "We may update these terms. The version you accepted when you placed your order is the one that applies to that order. If one part cannot be enforced, the rest still stands." },
    ],
    privacy: [
      { title: "What we collect and why", text: "When you get an invoice we store your name, email, country, company and WhatsApp number if you give them, the country your order was sent from, your order and notes, and the terms you accepted. We use this to reply, prepare your quote, do the work, keep business records and deal with disputes. We do not sell it or use it for advertising." },
      { title: "Who can see it", text: "Only the studio. It is stored with Supabase (servers in London), the site runs on Vercel, and order alerts are sent through Resend. If you contact us on WhatsApp or by email, those companies handle your message too. These services may process data outside Nigeria." },
      { title: "On your device", text: "Your browser keeps your current order, your country and the latest prices so the page works when you come back. The site reads the country of your connection to show the right price list. There are no advertising or tracking cookies." },
      { title: "How long, and your rights", text: "We keep orders for up to six years for accounts and disputes, and delete enquiries that go nowhere sooner on request. You can ask to see, correct or delete your details by emailing us. You can also complain to the Nigeria Data Protection Commission." },
    ],
  },
  ngnPerUsd: 1400,
};

/** Picking any of these prompts for hosting in the order. */
export const WEB_SERVICE_IDS = ['single-page-no-backend', 'single-page-with-backend', 'frontend-only', 'backend-dev'];
export const HOSTING_SERVICE_ID = 'domain-hosting';
export const FREE_HOSTING_SERVICE_ID = 'free-hosting-setup';
