import { defineConfig } from 'astro/config'
const pages = process.env.GITHUB_PAGES_URL
// Set only by scripts/states.mjs, which builds each ice notice for review and tests.
const state = process.env.PUBLIC_ICE_STATE
const publicUrl = new URL(pages || 'https://www.pgoval.ca/')
export default defineConfig({
  site: publicUrl.origin,
  base: state ? '/' + state + '/' : publicUrl.pathname,
  // Project previews use the asset allowlist in scripts/routes.mjs.
  publicDir: pages ? './.work/empty-public/' : './public/',
  outDir: state ? './.work/states/' + state + '/' : pages ? './dist-pages/pg-oval/' : './dist/',
  devToolbar: { enabled: false },
  build: { inlineStylesheets: 'auto' },
})
