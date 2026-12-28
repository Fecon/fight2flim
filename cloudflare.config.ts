import { bindings, defineConfig, exports, triggers } from 'cf/config';

/* The first deploy creates the D1 database and R2 bucket named here. Keep the names. */
export default defineConfig({
  accountId: 'cb2d81d081cd2578c37d8b47131b0c19', // the dev server's AI calls and deploys go to this account
  worker: {
    name: 'fight2flim',
    compatibilityDate: '2026-02-24',
    compatibilityFlags: ['nodejs_compat'],
    entrypoint: './src/worker.ts',
    domains: ['fighttofilm.com', 'www.fighttofilm.com'],
    workersDev: false, // passkeys only work on fighttofilm.com
    triggers: [triggers.scheduled({ schedule: '* * * * *' })], // scheduled publishing
    env: {
      DB: bindings.d1({ name: 'fight2flim' }),
      MEDIA: bindings.r2({ name: 'fight2flim-media' }),
      IMAGES: bindings.images(),
      AI: bindings.ai({ dev: { remote: true } }), // translates imported clips; has no local version, so dev calls the real one
      EMDASH_ROOMS: bindings.durableObject({ worker: 'fight2flim', exportName: 'EmDashRoom' }),
      /* sign-in emails through Resend; EmDash's built-in SMTP reads these names */
      EMAIL_SMTP_HOST: bindings.text('smtp.resend.com'),
      EMAIL_SMTP_PORT: bindings.text('465'),
      EMAIL_SMTP_USER: bindings.text('resend'),
      EMAIL_SMTP_FROM: bindings.text('Fight2Flim Production <noreply@fighttofilm.com>'),
      EMAIL_SMTP_PASS: bindings.secret(), // Resend API key
    },
    exports: { EmDashRoom: exports.durableObject({ storage: 'sqlite' }) },
  },
});
