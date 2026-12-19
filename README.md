# XENODESIGNS Rate Card — v2

**Live:** https://xenodesigns-ratecard-v2.vercel.app

An interactive price list for the XENODESIGNS studio. Clients pick design and development services, see the cost add up live, and send an invoice (PDF, PNG or straight to WhatsApp) in three short steps. The studio can switch to **quote mode** to set agreed prices with a client, and edit the catalog from a small admin area.

v2 is a ground-up rebuild of [v1](https://github.com/adeshaq/xenodesigns-rate-card), with the same business rules, new architecture and a new visual identity.

## Stack

React 19 · TypeScript (strict) · Vite · Tailwind CSS v4 · GSAP (+ `@gsap/react`) · Lenis smooth scroll · [React Bits](https://reactbits.dev) components · jsPDF + html-to-image · Vitest

## v1 → v2: what was evaluated and changed

| Area | v1 | v2 |
| --- | --- | --- |
| **Build** | Tailwind, jsPDF and html2canvas from CDN `<script>` tags, plus an AI Studio import map that bypassed Vite. Six Google Font families loaded, two used. | Everything bundled from npm. Tailwind v4 via the Vite plugin. Self-hosted fonts (`@fontsource`). Export libraries and the admin area load on demand. |
| **Security** | Admin email + password and the quote-mode code (`xeno3121`, typed into search) were hard-coded in the client bundle. | No secrets in source. Admin passcode checked against a SHA-256 hash supplied at build time (`VITE_ADMIN_PASS_HASH`); quote mode is switched on from admin. Documented honestly as a convenience lock, not real auth. |
| **Architecture** | One 794-line page component holding all state; price maths duplicated in four places; prices copied into each selection and drifting from the catalog. | `useReducer` store + context. Order lines store only ids, quantity, options and notes; prices are always resolved from the catalog by one pure `computeTotals()` function. |
| **Correctness** | Invoice number came from `Date.now()` at render, so the preview, PDF and PNG showed different numbers. Unguarded `JSON.parse` on load could white-screen the app. Admin edits shadowed new default prices forever. | Invoice number generated once per checkout. All storage reads are guarded. Catalog is versioned: admin sees when a newer built-in catalog has shipped. |
| **Tests** | None. | Vitest suite for pricing: ranges, options, held-back items with a brief, quote-mode overrides, stale ids. |
| **Dead code** | Empty `AIProjectScoper.tsx` and `TotalCost.tsx`; 360-line `BusinessCardCreator` never mounted; unused Gemini env wiring; AI Studio README. | Removed. |
| **UX flow** | Splash screen blocking ~3 s on every visit, a 4-step onboarding modal, then a payment terms modal, then on checkout a disclaimer modal → client modal → preview modal. `window.confirm` / `alert`. Domain hosting silently added at checkout. | No splash or tour: the page explains itself. Payment terms live on the order slip. Checkout is one drawer with three visible steps and inline validation. Two-tap "Start over". Hosting is suggested on the slip with a real choice (custom domain or free). |
| **Sharing** | Downloaded a PNG, then `alert()` told the user to attach it manually. | On phones that support it, the Web Share API attaches the invoice image to WhatsApp directly; elsewhere it falls back to download + prefilled chat. |
| **Accessibility** | Icon-only `+`/`−` without labels, modals without focus handling or Escape, no reduced-motion support. | Labelled controls, `aria-live` quantities, dialogs with focus trap, Escape and focus return, visible focus rings, `prefers-reduced-motion` respected everywhere (GSAP included). |
| **Design** | Generic glassmorphism on a grey gradient; tier cards in bronze/silver/gold/cyan tints; terse copy ("DIAMOND PACKAGE", bare feature lists). | A dark, layered sales page in the brand's ink blue and pink: live grain gradient hero, shuffling package cards, packages that pin and stack as you scroll, a bento overview, hover-lit service cards and a floating glass order dock. Every package and service rewritten with a pitch, who it's for, what you get and a timeline. |

## Interaction and motion

- **Hero:** headline lines rise out of a mask on load (GSAP) over a live **Grainient** shader; the four brand packages shuffle in a 3D **CardSwap** stack beside it.
- **Brand packages:** a **ScrollStack**, so each package pins and the next slides over it, scaling and dimming the one beneath. The featured package sits in a **BorderGlow** frame.
- **Overview:** a **MagicBento** grid with spotlight, border glow and magnetism; the big tile shows the package price ladder. Tiles scroll to their section.
- **Service cards:** a cursor-following light, lift on hover, a pink edge once picked, **ClickSpark** on Add, and an **AnimatedContent** stagger as they enter.
- **Order:** a **GlassSurface** dock slides up after the first pick, with a rolling-digit **Counter** total. It opens a drawer showing the 60/40 split in naira.
- **Scrolling:** Lenis inertial scrolling on GSAP's ticker; nav links glide to sections. Reduced-motion settings turn all of it off.

## Pricing changes in this version

| Service | Before | Now |
| --- | --- | --- |
| Spark (was Bronze) | ₦50,000 | ₦60,000 |
| Launch (was Silver) | ₦80,000 | ₦110,000 |
| Signature (was Gold) | ₦300,000 | unchanged |
| Flagship (was Diamond) | ₦600,000 | unchanged |
| Logo design | ₦35,000 | ₦45,000 |
| Flyer or poster | ₦15,000–50,000 | ₦20,000–50,000 |
| New: logo animation, staff ID card, invoice template, monthly social kit | — | ₦80,000 / ₦15,000 / ₦15,000 / ₦150,000 |

Dollar prices are no longer typed in by hand: they are derived from naira with one rate (`NGN_PER_USD` in `src/data/contact.ts`).

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm test
npm run build
```

### Admin

1. Hash a passcode: `node -e "console.log(require('crypto').createHash('sha256').update('your-passcode').digest('hex'))"`
2. Put it in `.env.local` as `VITE_ADMIN_PASS_HASH=<hash>` (or in your host's env settings).
3. Open `/#/admin`.

Catalog edits save to that browser. Use **Export JSON** / **Import JSON** to move them, and update `src/data/catalog.ts` (bump `CATALOG_VERSION`) to ship new prices to everyone.

## Project layout

```
src/
  components/reactbits/   React Bits components (MIT + Commons Clause, © David Haz)
  components/ui/          Dialog, Stepper, CountFigure
  data/                   catalog + contact/payment constants
  features/catalog/       rate card page: hero, rows, package tags, order slip
  features/checkout/      checkout drawer, invoice, PDF/PNG export
  features/admin/         passcode gate, catalog editor, quote mode
  lib/                    types, pricing (+ tests), store, storage, money
```

## Credits

UI components in `src/components/reactbits` come from [React Bits](https://github.com/DavidHDev/react-bits) by David Haz, used under its MIT + Commons Clause licence.
