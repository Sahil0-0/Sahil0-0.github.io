# CODEMAP

Read this instead of exploring. Rules live in `CLAUDE.md`; this is only *where things are*. Update it when files move.

## Mindmap

```mermaid
mindmap
  root((portfolio))
    Entry
      app/layout.tsx
        4 fonts → CSS vars --nf-*
        metadata + favicon
      app/page.tsx
        client, tab state "meh"
        Watermark + cloud portrait + NavBar
    Components
      NavBar
        fixed bottom, 5 tabs from config/nav
        Marker slides 4 corner brackets
      Watermark
        8 MarqueeRow, POLYMATH
        sets --watermark-rows
      MarqueeRow
        CSS keyframes, enter then loop
        motion-reduce stops it
      Loader
        cloud floats, fades out
        NOT MOUNTED
    View
      Landing.tsx
        full 1728x1117 collage
        Pin and Rot helpers
        NOT MOUNTED
    Config
      motion.ts
        tab slide, marquee, loader, float
      nav.ts
        TABS and TabId
    Styling
      app/globals.css
        theme tokens: color, text, spacing f1-f8, radius, shadow
        marquee keyframes + utilities
    Public
      landing 33 files, about 10MB
      fonts, gifs, icons, images
      work-projects phone.gif
    Ship
      next.config.ts output export
      deploy.yml main → GitHub Pages
```

## File index

| File | Lines | Does |
|---|---|---|
| `app/layout.tsx` | 47 | Loads Urbanist, Google Sans Flex, Big Shoulders (local) + Gochi Hand (google) as CSS vars; sets metadata |
| `app/page.tsx` | 53 | Home. `useState<TabId>("meh")`; renders Watermark, available-for-work badge (bottom-left, `w-badge`), manga stack (`landing/manga-leaning.png`, tilt baked into the image, flush to the section's bottom-right), centered cloud portrait with its hanging items, NavBar |
| `app/components/NavBar.tsx` | 88 | Fixed bottom bar. Buttons call `onChange(id)`. `Marker` CSS-transitions `left`/`right`, inset by `--joystick-gap/2` on the sides facing the joystick; work/playground labels shift `gap/4` to stay centred. `Joystick` sits on the work/playground boundary (`sm:` up, width `--spacing-joystick`), two layers `landing/nav-joystick-base.png` + `-stick.png`; the stick rotates ±`JOYSTICK_TILT_DEG` about `JOYSTICK_PIVOT` on a spring; `--joystick-gap` = lever width + 2×`f5`. Icons for resume/hi shown `sm:` and up |
| `app/components/Watermark.tsx` | 18 | Container-query box, `ROWS = 8`, alternates `reverse` per row |
| `app/components/MarqueeRow.tsx` | 42 | Two copies of `text.repeat(10)`, staggered entry then infinite scroll |
| `app/components/HangingItem.tsx` | 52 | Markup only, one per `THREAD_ITEMS` entry: SVG in the cloud wrapper's frame (1 unit = 1% of cloud width, origin = cloud top-left, `overflow-visible`) holding the rope `path` and the item `<g>`/`<image>` with any stickers on top (`cursor-grab`, `active:cursor-grabbing`). Rendered before the cloud so the cloud covers the rope's end. Takes `item` and `anchorRef` (the cloud's `motion.div`) |
| `app/hooks/useThreadRope.ts` | 255 | Everything behind it. A cubic Bezier thread pinned at the item's `anchor` and at its `cloudAnchor` (fraction of the cloud's live bounding rect, so it follows the float), drooping by `ROPE_DROOP` and kept above the section's bottom edge. Its control points ease toward their target (`ROPE_EASE`), so it cannot oscillate. Position comes from the item's `at` on load and resize, jittered by `PLACE`. Item drag via pointer capture on the image, clamped to the section. Window pointer movement near the thread sways it along the motion (`ROPE_PULL*`), skipped while dragging. A rAF loop writes `d`/`transform` straight to the DOM. Reduced motion: no loop and no cursor pull; drag still works and redraws the thread per move |
| `app/config/thread.ts` | 74 | Frame size, `ThreadItem` and `Sticker` types, `THREAD_ITEMS` (camera, tv, work folder, art card; `art-card.png` has its toolbar and shadow baked in): image, label, size, position (fraction of the section), tilt, item anchor, cloud anchor, optional stickers (centre as fraction of the item, `size` as fraction of item width) |
| `app/components/Loader.tsx` | 35 | `motion.div` overlay with `exit` fade. Reduced motion: no float, 0s exit |
| `app/view/Landing.tsx` | 212 | Figma collage: `STRINGS`, `STICKERS` arrays + absolute `Pin`/`Rot` pieces in `aspect-[1728/1117]` |
| `app/config/motion.ts` | 120 | `TAB_SLIDE*`, `MARQUEE_*`, `LOADER_*`, `FLOAT_ANIMATE`, `ROPE_*` (droop, entry, floor gap, ease, pull) |
| `app/config/nav.ts` | 9 | `TABS` (meh, work, playground, resume, hi) and `TabId` |
| `app/globals.css` | 111 | `@theme inline` tokens, marquee `@keyframes`, `html/body` overflow hidden |

## Wiring

- `page.tsx` → `NavBar` (state up) and `Watermark` → `MarqueeRow`.
- `NavBar` → `config/nav` (TABS) + `config/motion` (TAB_SLIDE).
- `MarqueeRow` → `config/motion` + keyframes in `globals.css`.
- `Loader` → `config/motion`. Nothing imports `Loader` or `Landing` yet.
- Path alias: `@/*` → repo root.

## Gaps and gotchas

- `Loader` and `Landing` are built but unmounted. `page.tsx` shows a cloud-only stand-in.
- `logo-bluestone.png` is the Red Bull sticker and `logo-redbull.png` is the Bluestone one.
- `TABS` has `href`s (`/work`, `/playground`, `/resume.pdf`) but `NavBar` only calls `onChange`. No routes exist yet.
- `/resume.pdf` is not in `public/`.
- Landing has no phone composition (see `CLAUDE.md`).
- `Landing.tsx` hardcodes the hero copy (rule 3 says content belongs in `config/`).
- `cloud-portrait.png` crop classes are duplicated in `page.tsx`, `Loader.tsx`, `Landing.tsx`.
- `NavBar.tsx` has a stray blank line inside the button before `{item.label}`.
- Old build (LeftPanel, MainPanel, projects, hooks) is deleted. See tag `v1-archive`.
