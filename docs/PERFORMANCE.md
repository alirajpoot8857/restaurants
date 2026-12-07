# Restaurant Website Performance Architecture

## Core Runtime Design
1. **One Loop (`gsap.ticker`)**: Lenis (`autoRaf: false`, `lerp: 0.1`, `syncTouch: false`), the shared animation ticker (`subscribeSharedTick`), and the adaptive quality governor (`stepQualityGovernor`) all share one `gsap.ticker` callback. No standalone `requestAnimationFrame` or per-frame `setInterval` loops exist for visual effects.
2. **One Shared `IntersectionObserver` (`hooks/useInView.ts`)**: Components share one `IntersectionObserver` instance per `rootMargin` bucket. Sections pause CSS loops (`[data-active="false"] .css-loop`), disable off-screen GSAP scrub `ScrollTrigger`s, and unmount or pause timers when out of view.
3. **Zero `setState` on Scroll or Pointer Move**:
   - One global passive `pointermove` listener writes `--mx`, `--my`, `--mnx`, `--mny` to `<html>` and updates `pointerState` in `lib/perf/runtimeStore.ts`.
   - Lenis `'scroll'` updates `--marquee-speed` on `<html>` and `scrollState` in `lib/perf/runtimeStore.ts`.
   - Cursor, magnetic pull, 3D tilt, menu floating preview, spotlights, and progress bars read refs / `gsap.quickTo` / CSS variables directly without React re-renders.
4. **One Unified `<canvas>` (`AmbientEffectsCanvas.tsx`)**: Ambient cuisine particles, cursor trail (max 20 points), and pooled confetti bursts share a single fixed `desynchronized` canvas with DPR capped (`1.25` in `L2`, `1.5` mobile, `2` desktop) and complete idle skip.
5. **Adaptive Quality Governor (`lib/perf/qualityGovernor.ts`)**: Samples FPS over 2s rolling windows after the intro loader finishes. Drops `L3 -> L2 -> L1 -> L0` on 2 consecutive `< 45fps` windows and recovers after `> 58fps` for 5s (4s cooldown). Initial level respects `hardwareConcurrency`, `deviceMemory`, `saveData`, `connection.effectiveType`, and `prefers-reduced-motion`.
6. **Code Splitting & GPU Containment**:
   - Framer Motion runs under `<LazyMotion features={domAnimation} strict>` with `m.*` components.
   - Heavy below-the-fold sections load with `next/dynamic` inside `<LazySection>` fixed-height placeholders (`rootMargin: '420px'`).
   - Below-the-fold sections apply `content-visibility: auto; contain-intrinsic-size: auto 720px;` (`.perf-section`), cards apply `contain: layout paint style` (`.perf-card`), and marquee strips use `overflow: clip; contain: paint;` (`.perf-strip`).

---

## Complete Animation Inventory

| Section | Animation / Effect | Technique | Activation Condition | Tier & Governor Behavior (`full / lite / reduced` & `L3–L0`) |
| --- | --- | --- | --- | --- |
| **Global** | Smooth scroll + velocity var | Lenis (`lerp: 0.1`, `autoRaf: false`) + `gsap.ticker` | Mounted on client | `full`/`lite`: Lenis active; `reduced`: native scroll |
| **Global** | Custom cursor + label pill | `gsap.quickTo` + `subscribePointer` | Fine pointer (`full`) | `full`: active; `lite`/`reduced`: off |
| **Global** | Particles, cursor trail & confetti pool | Single `<canvas>` (`AmbientEffectsCanvas`) | Tab visible + active/not idle | `L3`: 24 particles / 20 trail; `L2`: 12 / 10; `L1`/`L0`/`lite`/`reduced`: off (confetti stays on except `reduced`) |
| **Global** | Ambient mesh blobs + tile grain | Pre-blurred `radial-gradient` + `64x64` canvas PNG | `full` + `L3/L2` | `L3/L2`: CSS var `--mnx/--mny`; `L1/L0/lite/reduced`: blobs off |
| **Global** | Top progress bar + Back-to-Top ring | Direct DOM `transform`/`stroke-dashoffset` via `subscribeScroll` | Scroll > 0 | Active in all tiers (no transition in `reduced`) |
| **Global** | Scroll path line | GSAP ScrollTrigger `prepareSvgPathDraw` | Desktop `full` + `intensity: max` | `full`: draws on scroll; `lite/reduced`: hidden |
| **Global** | Konami Easter Egg | Key listener -> `triggerConfettiBurst` | Konami sequence | `full/lite`: pooled canvas confetti; `reduced`: off |
| **Loader** | Odometer, liquid bowl, 3D flip word, shaped reveal | `subscribeSharedTick` + `m.*` + SVG `clipPath` | Once per session | `full`: ~2.4s; `lite`: ~1.25s; `reduced`: 0.45s fade |
| **Navbar** | Hide on scroll, active pill, text-roll, circle mobile menu | `subscribeScroll` + `IntersectionObserver` + `m.path` | Scroll thresholds / tap | `full/lite`: full; `reduced`: instant fade |
| **Hero** | 3-layer mouse depth, ink wipe, exploding cutouts, shimmer, countdown | `gsap.quickTo` + `useInView` + hover-only `feTurbulence` | Visible (`useInView`) | `L3`: shimmer + 3-layer depth; `L2`: depth scaled 0.6; `L0/reduced`: static |
| **Double Marquee** | Crossing opposite strips, hover letter lift, velocity speed | CSS `@keyframes` + `--marquee-speed` + `data-active` | Visible (`useInView`) | `full/lite`: CSS loop paused offscreen/hover; `reduced`: paused |
| **Our Story** | Shutter curtains, straightening photos, word scrub, signature draw, magnifier | GSAP single timeline + `m.div` + DOM lens | Visible (`useInView`) | `full`: all; `lite`: no magnifier/word scrub; `reduced`: static |
| **Craft Sequence** | Pinned 5-step squash-and-stretch + dotted ring + steam + split-flap | GSAP `matchMedia` pin (`scrub: 0.5, anticipatePin: 1`) | Visible >= 768px | `full/lite`: desktop pin / mobile cards; `reduced`: static cards |
| **Signature Dishes** | Pinned horizontal track + velocity skew + spice meter + 3D tilt | GSAP pin + `quickTo('skewX')` + `TiltCard` | Visible >= 768px | `full`: tilt + skew + scale; `lite`: swipe snap; `reduced`: static |
| **Full Menu** | Sliding category pill, alternating deal, odometer prices, spring preview | `m.article` (capped 12) + `gsap.quickTo` preview + `WaveText` | Tab/hover interaction | `full`: preview + wave; `lite`: tab shuffle; `reduced`: instant |
| **Name Wall + Roulette** | Opposite scroll rows + dynamic Plate Roulette wheel | GSAP scrub + `next/dynamic` (`ssr: false`) CSS wheel | Visible + click | `full/lite`: spin + canvas confetti; `reduced`: instant pick |
| **Chef's Special** | Zoom-through scroll, orbiting CSS pills, spotlight, odometer price | GSAP scrub + CSS `orbit-float` + DOM radial mask | Visible (`useInView`) | `full`: spotlight + orbit + zoom; `lite`: static; `reduced`: static |
| **Gallery + Playground** | Masonry dock magnify, pointer skew, lightbox, drag physics playground | GSAP hover + `next/dynamic` `FoodPlayground` | Visible / click | `full`: dock + drag physics; `lite`: lightbox + static cutouts; `reduced`: simple fade |
| **Reviews** | 3D card stack, word type-in, odometer rating, SVG timer ring, CSS marquee | `m.div` + SVG `strokeDashoffset` + CSS marquee | Visible (`useInView`) | `full/lite`: auto-slide + marquee; `reduced`: manual dots |
| **Reservation** | 3D step turn, animated chairs, checkmark path draw, ticket stamp, `.ics` | `m.div` + SVG `strokeDasharray` + `triggerConfettiBurst` | User interaction | `full/lite`: full; `reduced`: simple transitions |
| **FAQ** | Icon micro-animations + plus/minus morph + `grid-template-rows` | CSS grid transition + `m.span` | Accordion click | Smooth across all tiers |
| **Visit Us** | Route path draw, squash-bounce pin, split-flap live hours | `prepareSvgPathDraw` + `LiveStatusPanel` | Visible (`useInView`) | `full/lite`: route draw + pin bounce; `reduced`: static |
| **Footer** | Curtain reveal, cursor-proximity wordmark, spotlight, doodle easter egg | CSS `sticky` + DOM `transform` + `ConfettiBurst` | Scroll / hover / click | `full`: curtain + proximity + spot; `lite/reduced`: static footer |
