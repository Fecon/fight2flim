import cloudflare from '@astrojs/cloudflare';
import react from '@astrojs/react';
import { d1, r2 } from '@emdash-cms/cloudflare';
import { defineConfig } from 'astro/config';
import emdash from 'emdash/astro';

/* English lives at /en and is drawn by the same page files as Thai */
const englishPages = {
  name: 'english-pages',
  hooks: {
    'astro:config:setup': ({ injectRoute }) => {
      injectRoute({ pattern: '/en', entrypoint: './src/pages/index.astro' });
      injectRoute({ pattern: '/en/works/[slug]', entrypoint: './src/pages/works/[slug].astro' });
    },
  },
};

export default defineConfig({
  output: 'server',
  i18n: { defaultLocale: 'th', locales: ['th', 'en'] }, // EmDash reads this too: translations in the admin, hreflang, sitemap
  /* only the dev server needs a line to the real Workers AI; astro check would never exit with one open */
  adapter: cloudflare({ remoteBindings: process.argv.includes('dev') }),
  integrations: [
    englishPages,
    react(), // the admin UI needs it; the public page ships no React
    emdash({
      database: d1({ binding: 'DB', session: 'auto', coalesce: true }),
      storage: r2({ binding: 'MEDIA' }),
      plugins: [{
        id: 'clip-import',
        version: '1.0.0',
        format: 'native',
        entrypoint: '/src/plugins/clip-import/index.ts',
        adminEntry: '/src/plugins/clip-import/admin.tsx',
      }],
    }),
  ],
  devToolbar: { enabled: false },
});
