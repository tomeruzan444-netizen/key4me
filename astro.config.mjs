import { defineConfig } from 'astro/config';

// Static, ultra-fast build. Same domain as the existing site so all
// internal links and /wp-content/uploads image paths stay 1:1.
export default defineConfig({
  site: 'https://www.keyforme.co.il',
  trailingSlash: 'always',
  compressHTML: true,
  build: {
    inlineStylesheets: 'always',
    format: 'directory',
  },
  // Prefetch disabled: it was the only client JS left in the critical path and
  // the source of a forced reflow (it reads link geometry). Pages are static and
  // light, so navigation stays fast without it — and now zero render-path JS.
  prefetch: false,
});
