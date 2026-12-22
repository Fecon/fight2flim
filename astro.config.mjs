import cloudflare from '@astrojs/cloudflare';
import react from '@astrojs/react';
import { d1, r2 } from '@emdash-cms/cloudflare';
import { defineConfig } from 'astro/config';
import emdash from 'emdash/astro';

export default defineConfig({
  output: 'server',
  adapter: cloudflare(),
  integrations: [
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
