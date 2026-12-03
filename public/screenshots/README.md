# Screenshot slot

Sample ads on the site are generated in code (`lib/adArt.ts`). To show real exports instead:

- Put 4:5 images here, e.g. `food.webp`, `fashion.webp` (800 × 1000 works well).
- In `components/ui/AdImage.tsx`, change `src` to `/screenshots/${industry}.webp`.
- For the 3D scenes, load them in `lib/textures.ts` `adTexture()` with `THREE.TextureLoader`.
