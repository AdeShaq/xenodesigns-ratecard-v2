# XENODESIGNS Rate Card — v2

**Live:** https://xenodesigns-ratecard-v2.vercel.app

An interactive price list for the XENODESIGNS studio. Clients pick design and development services, see the cost add up live, and send an invoice (PDF, PNG or straight to WhatsApp) in three short steps. The studio can switch to **quote mode** to set agreed prices with a client, and edit the catalog from a small admin area.

v2 is a ground-up rebuild of [v1](https://github.com/adeshaq/xenodesigns-rate-card), with the same business rules, new architecture and a new visual identity.

## Stack

React 19 · TypeScript (strict) · Vite · Tailwind CSS v4 · GSAP (+ `@gsap/react`) · [React Bits](https://reactbits.dev) components · jsPDF + html-to-image · Vitest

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
| **Design** | Generic glassmorphism on a grey gradient; tier cards in bronze/silver/gold/cyan tints. | A two-colour **risograph** identity: cool paper, riso-blue ink, fluorescent-pink second plate overprinted (multiply) only where the client has made a choice. Packages are garment hang-tags, a nod to the studio's clothing-design work. |

## Motion

There is one orchestrated moment: on load the blue plate of "Rate card" prints letter by letter (React Bits **SplitText**), then the pink plate slides in and lands slightly off register. Everything else moves only in response to the user:

- picking a service runs a pink highlighter pass along the row (GSAP)
- totals tween to their new value (GSAP)
- the category marker slides under the active tab (GSAP)
- **ClickSpark** on "Add", **Magnet** on "Get my invoice", **SpotlightCard** on the package tags, **AnimatedContent** reveals the tags once, **Noise** gives the paper its grain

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
