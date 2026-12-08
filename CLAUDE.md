# Portfolio — working contract

Personal portfolio for Sahil Singh (Design Engineer). Motion- and interaction-heavy
by design. Read this before any UI, motion, or layout change.

The previous build was deleted deliberately; we are rebuilding from scratch.
It is preserved at the `v1-archive` tag — `git show v1-archive:app/page.tsx` to
consult it, but do not copy from it without a reason.

Where things are: `CODEMAP.md`. Read it before exploring the tree.

## Stack (do not add to it without asking)

- Next 16 App Router, React 19, TypeScript strict
- **`output: "export"`** → static HTML to GitHub Pages via `.github/workflows/deploy.yml`.
  No server at runtime: no server actions, no route handlers, no `next/image`
  optimization, no dynamic route without `generateStaticParams`. A change that
  breaks `npm run build` breaks the deploy.
- Tailwind v4, CSS-first config in `app/globals.css`. No `tailwind.config`.
- `motion` (motion/react) — the **only** animation dependency. No GSAP, no Lenis,
  no react-spring. If a CSS `@keyframes` does it, use that instead.

## Hard rules

1. **No raw values in components.** Colors come from `--color-*` tokens declared in
   `@theme inline` and used as Tailwind utilities. Durations and easings come from a
   motion scale in `app/config/`. A hex or a bare `0.28` inside a `.tsx` is a bug.
2. **One device system, chosen once: Tailwind's default breakpoints**
   (`sm` 640, `md` 768, `lg` 1024, `xl` 1280). Never add a second mechanism — no
   custom `useDeviceClass`, no `data-device` attributes, no bespoke media queries
   for device branching.

   Scaling is done with *fluid tokens*, not breakpoints: the collage is
   percentage geometry inside an aspect-locked stage, and type/space/radius use
   `clamp(floor, Npx/1728 as vw, design px)`. Breakpoints are only for changes
   of **composition** — things that move, stack, or disappear. If a value just
   needs to get smaller, it is a fluid token, not a breakpoint.
3. **Content lives in `app/config/`.** Projects, links, labels, counts. Never
   hardcode a project or a URL into a view.
4. **One spacing scale**, declared as tokens before the second screen is built.

4b. **Figma is a reference, not a spec — chrome and content scale differently.**
   The design is drawn at 1728px wide, so its measurements are poster-scale: a
   120px nav with 24px labels. Taken literally that reads as a billboard, not a
   site. *Content* (the collage) keeps Figma's proportions, because holding its
   relationship to the artwork is the point. *Chrome* (nav, and anything
   persistent like it) gets real interface sizes and stays roughly fixed — a
   navigation bar should not grow because the monitor did. When the two
   conflict, legibility at the real size wins over fidelity to the frame.
5. **No comments in code.** None — not JSDoc, not `{/* */}`, not `//`, not CSS
   `/* */`. Names, structure, and tokens carry the meaning; a decision someone
   might undo belongs in this file or the commit message, not beside the code.
   The only allowed exceptions are tool directives (`eslint-disable`, etc.) that
   the toolchain reads. Applies to every new or edited file.
6. **Reduced motion from day one.** Every non-decorative animation respects
   `useReducedMotion()`. Ambient/looping motion stops entirely; transitions collapse
   to opacity or 0s. Retrofitting this is how it never gets done.
7. **Contrast is a build input, not a polish pass.** Body text ≥ 4.5:1, large text
   ≥ 3:1. The previous palette shipped link text at 2.4:1 — check before committing
   a color, not after.
8. **Files stay flat.** `components/` = reusable, `view/` = page composition,
   `hooks/` = behavior, `config/` = data. No `components/ui/atoms/` tree.

## Skills to invoke, by task

| Doing this | Load this first |
|---|---|
| Any new screen, section, or visual change | `clean-ui-consistency:clean-ui-consistency` |
| Adding/renaming a token, auditing hardcoded values | `design:design-system` |
| "Does this look right?" / reviewing a layout | `design:design-critique` |
| Before shipping a screen, or touching color/focus/targets | `design:accessibility-review` |
| Writing any user-facing string, label, CTA, empty state | `design:ux-copy` |
| Implementing from a Figma file | `figma:figma-design-to-code` |
| Porting animation out of Figma | `figma:figma-implement-motion` |
| Writing/refactoring any code | `ponytail:ponytail` (active by default) |
| Reviewing a diff for bugs | `/code-review` |
| Reviewing a diff for bloat | `ponytail:ponytail-review` |
| Verifying a change in the real app | `run` + the built-in browser |

## Definition of done for a UI change

- `npm run lint` and `npm run build` both clean (build = the deploy gate).
- Checked at phone, tablet, and desktop widths — each is its own layout, not a
  scaled version of the one above it.
- Motion verified with `prefers-reduced-motion: reduce` on.
- No new color, duration, or easing literal introduced.

## Assets on hand (kept from v1, reuse freely)

`public/fonts` — Urbanist, Inter, Manrope, Google Sans Flex (all variable).
`public/gifs` — 11 looping sprite gifs. `public/images/arts` — 14 art pieces.
`public/images/dev` — 14 project shots. `public/icons` — SVG icon set.
Note: `/resume.pdf` was linked in v1 but never existed in `public/` — add the real
file before linking it again.

## Landing page assets (`public/landing/`)

33 files pulled from the Figma frame. Three arrived from Figma with wrong
extensions and were renamed to match their real bytes — `card-trading-inner.gif`
(an animated GIF: the clip playing on the TV), `console-body.jpg`,
`nav-spiderman.jpg`. Check `file` before trusting an extension from a Figma export.

**Debt: the folder is ~10MB.** `card-trading-inner.gif` is 3.4MB and
`cloud-portrait.png` is 1.9MB, rendering at 236×206 and 528×562 respectively.
With `images.unoptimized` there is no build step to save us, so this is the
page weight as shipped. Compress before the site goes live.


## Known gap: the landing page has no phone composition

The Figma file has 20+ 402x874 phone frames, but none for `portfolio landing
page` (4544:69) — that frame exists only at 1728x1237. The collage is fluid and
correct from roughly tablet up; below that the aspect-locked hero gets too short
for the type's clamp floor and the copy collides with the artwork.

This is a design gap, not a code one. A 1728-wide collage cannot be scaled to
375 — it needs its own arrangement. The nav is already handled: it is a fixed
overlay, independent of the collage, and fits five labels at 375.


## Nav: the narrow-screen limit

Five equal slots and the word PLAYGROUND are in tension. Measured at 10px, the
label needs 67px; the slot is `(viewport - 14) / 5`. So it fits at **360px and
up**, and overruns by ~6px at 320px (iPhone SE 1st gen). Fixing 320 needs a
*design* call, not a smaller font: shorter label on phones, or the bar stops
being five-across. Do not shrink the type below 10px to paper over it.
