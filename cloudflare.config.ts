import { bindings, defineConfig, exports, triggers } from 'cf/config';

/* The first deploy creates the D1 database and R2 bucket named here. Keep the names. */
export default defineConfig({
  worker: {
    name: 'fight2flim',
    compatibilityDate: '2026-02-24',
    compatibilityFlags: ['nodejs_compat'],
    entrypoint: './src/worker.ts',
    domains: ['fighttofilm.com', 'www.fighttofilm.com'],
    workersDev: true, // temporary: set back to false once every admin has a passkey on fighttofilm.com
    triggers: [triggers.scheduled({ schedule: '* * * * *' })], // scheduled publishing
    env: {
      DB: bindings.d1({ name: 'fight2flim' }),
      MEDIA: bindings.r2({ name: 'fight2flim-media' }),
      IMAGES: bindings.images(),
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
