# codedbysahil

Personal portfolio. Next.js (App Router) statically exported to GitHub Pages.

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # static export to ./out — this is the deploy gate
npm run lint
```

Pushing to `main` builds and publishes via `.github/workflows/deploy.yml`.

Conventions and constraints live in [CLAUDE.md](CLAUDE.md).
