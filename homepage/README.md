# pwnanything website

Run these commands from the repository root with Node.js 22.12+ and Corepack. If you installed pnpm 10.6.2 directly, omit `corepack`.

```sh
corepack pnpm install --frozen-lockfile
corepack pnpm start
```

The preview serves both the homepage and the explorer at `/demo/`. Use `corepack pnpm dev` for Astro development and `corepack pnpm dev:dashboard` for the token-protected dashboard. The Astro development command rebuilds the explorer once at startup.

## Deployment

Run `corepack pnpm build:site` and publish the **contents** of `homepage/dist` to a static host. For a subdirectory, set `SITE_BASE` to its path with leading and trailing slashes before building, for example `/pwnanything/`. Keep directory index serving enabled.

The GitHub Pages workflow reads the repository’s Pages base path. In your own repository, select GitHub Actions as the Pages source and run **Deploy Homepage**. To deploy automatically when site files change on `main`, set the repository variable `DEPLOY_PAGES` to `true`. There is no preset custom domain. Optional repository variables `DEMO_GRAPH_URL`, `DEMO_DOMAIN_GRAPH_URL` and `DEMO_META_URL` must point to public JSON files accessible from the site. The default is a bundled sample.

Only the static explorer is public. A user can open a graph file in a tab. The graph remains in memory until the tab reloads or closes. Local source browsing requires the separate token-protected viewer. Never deploy a local dashboard server or private project artifacts as the public site.

## Browser checks

While preview is running, use `corepack pnpm --filter @pwnanything/dashboard test:site`. Set `PLAYWRIGHT_BROWSER_CHANNEL=chrome` for installed Chrome and `SITE_URL` for a non-default preview location.
