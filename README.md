# AI Ad Creative Studio — marketing site

Marketing website for **AI Ad Creative Studio** by S&S Global AI Solutions.
Next.js (App Router) + TypeScript + Tailwind CSS v4, with React Three Fiber for the 3D scenes.

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
```

Node 20+ is required.

## Configuration

| Env var | Default | Used for |
| --- | --- | --- |
| `NEXT_PUBLIC_APP_URL` | `https://app.ssglobalai.com` | "Start free" → `/signup`, "Login" → `/login` |
| `NEXT_PUBLIC_SITE_URL` | `https://ssglobalai.com` | canonical URL, Open Graph, sitemap |

## Editing content

All copy lives in **`lib/constants.ts`**: headlines, features, pricing, FAQ, footer links and the text inside the sample ads.

Placeholder content (logo marquee, stats, testimonials) is marked in that file and shows a small "Sample" chip on the page.
When you have real data, replace it and set `SITE.showPlaceholderLabels = false`.

Also replace before launch:

- `FOOTER.social` — real profile URLs
- `app/privacy` and `app/terms` — reviewed legal text
- `SITE.demoVideoSrc` — a real demo video (see `public/media/README.md`)

## Structure

```
app/
  layout.tsx            fonts, metadata, JSON-LD (SoftwareApplication + FAQPage)
  page.tsx              the sections in order
  opengraph-image.tsx   generated Open Graph image
  art/[slug]/route.ts   sample ads pre-rendered as static SVGs (/art/food-0.svg)
components/
  three/                HeroScene, StoryScene, OrbScene, Backdrop, shaders
  sections/             one file per page section
  ui/                   buttons, reveal text, tilt card, ad art, loader, modal
  providers/            Lenis smooth scroll synced with GSAP ScrollTrigger
lib/
  constants.ts          all copy
  adArt.ts              procedural ad illustrations, scenes and text layouts
  textures.ts           canvas textures for the 3D scenes
  device.ts             device tier detection
```

## How the 3D works

Everything is procedural: there are no image or model files. Sample ads are drawn from SVG in `lib/adArt.ts`;
the 3D scenes turn the same drawings into canvas textures.

- **Hero** — a phone holding a plain photo. On scroll, mouse movement or after a short delay, the photo's background burns
  away into particles, a new scene builds behind the product, and the headline, price and button fly in and snap into place.
  Six finished ads orbit around it. Bloom and a subtle depth of field run on capable devices.
- **How it works** — a pinned scroll story (GSAP ScrollTrigger drives progress): upload, scan, six variations fan out, then edit and share.
- **Final CTA** — a noise-displaced shader orb in a particle field.

Slots for real assets: `public/models/README.md` (GLB phone), `public/screenshots/README.md` (real ad exports).

## Performance and accessibility

`lib/device.ts` picks a tier on load:

- **high** — full scenes with postprocessing
- **low** (phones, ≤4 CPU cores or ≤4 GB memory) — same scenes, no postprocessing, fewer particles, lower pixel ratio
- **static** (no WebGL, data saver, or `prefers-reduced-motion`) — rendered posters, no WebGL at all

Add `?tier=high|low|static` to the URL to force a tier when testing.

Other details: three.js is code-split and only fetched after first paint on capable devices; each canvas pauses when
off-screen; the loading screen never stays longer than 1.5 s (a CSS fallback hides it even without JavaScript);
the hero poster has the same proportions as the 3D phone so there is no layout shift when the scene fades in.
Indic fonts load only when their characters are on screen.

Keyboard: skip link, focus rings, arrow keys on the before/after slider, tabs and pricing toggles, Escape closes the
mobile menu and demo dialog. Auto-moving content (marquees, language cycling, demo walkthrough) pauses on hover/focus
or has a pause control.
