# eggnet-site

The public homelab guide at https://eggnet.dev, built with [Starlight](https://starlight.astro.build).

Strangers read it: no tokens, real addresses or people's names. Private notes go in the `internal` repo.

- **Pages** are in `src/content/docs/guides/`. Add a new one to the sidebar in `astro.config.mjs`.
- **Diagrams** use `src/components/Flow.astro`, in an `.mdx` page.
- **Before pushing**, run `npm run build`.
- **Deploying**: a push to `main` goes live. Cloudflare Pages (project `eggnet`) runs `npm run build` and serves `dist`.
  Other branches get a preview at `<branch>.eggnet-2om.pages.dev`.
- **`functions/.well-known/webfinger.js`** is how Tailscale finds Pocket ID for `@eggnet.dev` logins. Don't remove it.
