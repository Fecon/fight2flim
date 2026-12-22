import { bindings, defineConfig, exports, triggers } from 'cf/config';

/* The first deploy creates the D1 database and R2 bucket named here. Keep the names. */
export default defineConfig({
  worker: {
    name: 'fight2flim',
    compatibilityDate: '2026-02-24',
    compatibilityFlags: ['nodejs_compat'],
    entrypoint: './src/worker.ts',
    triggers: [triggers.scheduled({ schedule: '* * * * *' })], // scheduled publishing
    env: {
      DB: bindings.d1({ name: 'fight2flim' }),
      MEDIA: bindings.r2({ name: 'fight2flim-media' }),
      IMAGES: bindings.images(),
      EMDASH_ROOMS: bindings.durableObject({ worker: 'fight2flim', exportName: 'EmDashRoom' }),
    },
    exports: { EmDashRoom: exports.durableObject({ storage: 'sqlite' }) },
  },
});
