# Sigma Talenta Group — web portal

Public portal and admin console for **Sigma Talenta Group** (`sigma-talenta.com`,
product `MAIN`), built with Next.js 16 (App Router), React 19, Tailwind v4 and shadcn/ui.
The three specialist brands — Sigma Professional, Sigma Manpower, Sigma Hospitality — are
published from the shared `sigma-talenta-api` backend.

## Development

```bash
npm install
npm run dev        # http://localhost:3000
npm run build
npm run start
npm run lint
```

`.env.local` needs `NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_SITE_URL`; `NEXT_PUBLIC_*`
values are inlined at build time, so rebuild after changing them. Local preview usually
runs on a spare port (`npx next start -p 3002`) because `:3001` is shared with the sibling
brand sites.

## Lottie scenes

Decorative Lottie animations live in `public/lottie/` and are rendered through the shared
client component `src/components/lottie-figure.tsx`:

- `lottie-web` is imported dynamically inside the component — never import it directly in
  a page or component; keep it out of initial page chunks.
- Each scene ships as a **light** and a **dark** JSON file. Lottie writes fill/stroke
  colours inline into the SVG, so the dark twin is a real JSON file (no CSS filter). The
  component picks one from `useTheme().resolvedTheme` (fallback: light).
- JSON files are imported statically next to the client wrapper that uses them (e.g.
  `not-found-view.tsx` imports `lost-page.json` + `lost-page-dark.json`); a file sitting in
  `public/lottie/` is not loaded on its own.
- `prefers-reduced-motion: reduce` freezes the scene on `staticFrame` (a frame where the
  composition is fully drawn). Animations pause when offscreen via `IntersectionObserver`;
  `playOn` controls behaviour (`visible` loop while visible, `hover` plays on hover/focus
  and once on touch devices, `once` plays one pass on visibility).
- Wrappers keep a fixed aspect ratio (`className`, e.g. `aspect-[3/2] w-full`) and
  `aria-hidden` so decoration never shifts layout or gets announced.

### Generate JSON

```bash
node scripts/generate-group-lottie.mjs          # write public/lottie/*.json
node scripts/generate-group-lottie.mjs --check  # verify committed files are in sync
```

The generator (`scripts/generate-group-lottie.mjs`, Node ESM, no dependencies) is the
single source for palettes and scene definitions. Current scenes: `lost-page.json` +
generated `lost-page-dark.json` (404), `group-network.json` + `group-network-dark.json`
(home "Why" band + About closing CTA band signature), `about-story` / `about-values`
(+ `-dark` twins) for the About "Who we are" / "What we stand for" sections, and the three
brand-card motifs `brand-professional`, `brand-manpower`, `brand-hospitality` (+ `-dark`
twins) rendered by `components/lottie/brand-motif.tsx` (emblem watermark stays; the motif
loops continuously while the card is on screen). The authored 404 geometry stays in
`public/lottie/lost-page.json`; its dark twin is produced by remapping the palette in the
script. All generated output is deterministic, committed, capped at 40KB per file and
rejects text layers.

### Add a scene

1. Add a builder in `scripts/generate-group-lottie.mjs` (canvas size, frame rate, layers,
   light/dark palettes) and register it in `SCENES` with its output file name.
2. Run the generator and commit the resulting JSON file(s).
3. Create a small client wrapper (or use the existing page component) that imports the
   light + dark JSON and renders `<LottieFigure … />` with a fixed `aspect-*` class,
   `staticFrame` and the right `playOn` mode.
4. Verify: animation changes over time, dark theme loads the dark colours, reduced motion
   stays on the static frame, no layout shift/overflow, and `lottie-web` is not in the
   initial page chunk.
