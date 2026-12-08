# Portfolio v4: minimal view

Personal portfolio for Sahil Singh (Design Engineer).

Work happens only on the `minimal-view` branch. Leave other branches and tags as
they are.

Where things are: `CODEMAP.md`. Read it before exploring the tree.

## Stack (do not add to it without asking)

- Next 16 App Router, React 19, TypeScript strict
- `output: "export"`: static HTML to GitHub Pages. No server at runtime, so no
  server actions, route handlers, `next/image` optimization, or dynamic route
  without `generateStaticParams`.
- Tailwind v4, configured in `app/globals.css`. No `tailwind.config`.

## Rules

1. No comments in code. Only tool directives such as `eslint-disable`.
2. No raw values in components. Colors, durations and easings are tokens.
3. Content lives in `app/config/`, never hardcoded into a view.
4. One spacing scale.
5. Responsive layout uses Tailwind's default breakpoints and nothing else.
6. Animations respect reduced motion.
7. Contrast: body text at least 4.5:1, large text at least 3:1.
8. Files stay flat: `components/` reusable, `view/` page composition,
   `hooks/` behavior, `config/` data.

## Done means

- `npm run lint` and `npm run build` are clean.
- A UI change works at phone, tablet and desktop widths.
