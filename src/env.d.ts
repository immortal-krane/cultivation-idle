/// <reference types="vite/client" />
/// <reference types="vite-plugin-pwa/client" />

interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL?: string;
  readonly VITE_SUPABASE_ANON_KEY?: string;
  /** The Supporter Pack's checkout page (platform/supporter.ts). Unset, the pack shows no buy button. */
  readonly VITE_SUPPORTER_CHECKOUT_URL?: string;
  /** The VAPID public key for reminders when the game is closed (platform/push.ts). Unset, there are none. */
  readonly VITE_PUSH_PUBLIC_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

/** The package version, baked in at build time by vite.config.ts. */
declare const __APP_VERSION__: string;
/** The day this build was made (vite.config.ts), shown beside the version in Settings. */
declare const __BUILD_DATE__: string;
