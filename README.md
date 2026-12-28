# eggnet-site

The public homelab guide at https://eggnet.dev, built with [Starlight](https://starlight.astro.build).

Strangers read it: no tokens, real addresses or people's names. Private notes go in the `internal` repo.

- **Pages** are in `src/content/docs/guides/`. Add a new one to the sidebar in `astro.config.mjs`.
- **Diagrams** use `src/components/Flow.astro`, in an `.mdx` page.
- **Before pushing**, run `npm run build`.
- **Deploying**: a push to `main` goes live. Arcane builds the image on the Docker host from `compose.yaml`. GitHub Actions
  only checks that it builds.
