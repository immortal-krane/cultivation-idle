// Legal and policy content. See docs/SPEC.md ("Compliance").
//
// FILL THESE IN before you tell anyone the game is "published by" you. The policies below are written to match what
// the app genuinely does, but only you can supply who operates it and how to reach you. Leaving a placeholder in
// place means the policy is incomplete, and the pages say so in plain sight.

export const OPERATOR = {
  /** Your name or registered business name. */
  name: 'Kranerr',
  /** Trading name shown to players. */
  service: 'Ascendant Dao',
  /** A contact address players can actually use for privacy requests. */
  email: 'Keifergrainger37@gmail.com',
  /** Registered address, if you operate as a business. Leave empty if you are an individual. */
  address: '',
  /** Company registration number, if any. */
  companyNumber: '',
  /** The country whose law governs the terms, e.g. "England and Wales". */
  jurisdiction: 'Ontario',
  lastUpdated: '2026-11-24',
} as const;

export const isPlaceholder = (value: string) => value.startsWith('TODO');
export const OPERATOR_INCOMPLETE = Object.values(OPERATOR).some((v) => typeof v === 'string' && isPlaceholder(v));

/** Everything the game stores, in one place, so the privacy page can never drift from the code. */
export const DATA_WE_STORE = [
  {
    what: 'Email address',
    where: 'Supabase (authentication)',
    why: 'To create your account, sign you in and send password resets.',
    basis: 'Necessary to provide the service you asked for (contract).',
    keptFor: 'Until you ask us to delete your account.',
  },
  {
    what: 'Password',
    where: 'Supabase (authentication)',
    why: 'To sign you in. It is stored hashed; nobody can read it back, including us.',
    basis: 'Necessary to provide the service (contract).',
    keptFor: 'Until you ask us to delete your account.',
  },
  {
    what: 'Your save file: character name, realm, stage, play time and the full game state',
    where: 'Supabase (one row per account) and your own browser',
    why: 'So your cultivator survives a refresh and follows you between devices.',
    basis: 'Necessary to provide the service (contract).',
    keptFor: 'Until you delete the save or your account.',
  },
  {
    what: 'Sign-in session tokens',
    where: 'Your browser, under the key ascendant-dao-auth',
    why: 'To keep you signed in between visits.',
    basis: 'Strictly necessary.',
    keptFor: 'Until you sign out or the token expires.',
  },
  {
    what: 'Anonymous play statistics: your realm, which life it is, and hours played',
    where: 'Supabase, once a day. Nothing identifies you or your device: no account, name, email or id.',
    why: 'To see where players stop climbing, so the game can be made better there. Only if you said yes; change it in Settings.',
    basis: 'Your consent, asked once in the game. Withdraw it at any time in Settings.',
    keptFor: 'Up to two years, then deleted.',
  },
  {
    what: 'The Heavenly Ranking, only if you join it: your cultivator’s name, title, race, path, realm, combat power and fighting numbers, beasts slain, achievements, spirit stones and which life it is, and, if you lead a sect, its name, strength, renown and how many disciples and lower realms it holds',
    where: 'Supabase, where every visitor to the ranking can read it. Never your email or anything else about your account.',
    why: 'So other players can see where you stand and duel your cultivator. Nothing is published until you press “Show me on the Heavenly Ranking”.',
    basis: 'Your consent, given by joining. Withdraw it at any time with “Take me off it”, which deletes the entry.',
    keptFor: 'Until you take yourself off the ranking, or delete your account.',
  },
  {
    what: 'Friends and gifts, only if you use them: a friend code for your account, the name your friends see you by (your cultivator’s), who your friends are, and the gifts you send and receive (only their kind and a letter chosen from a fixed list; nothing you type)',
    where: 'Supabase. Only you and your friends can see these, and only through the game.',
    why: 'So you can add friends and send each other gifts.',
    basis: 'Necessary to provide a feature you chose to use (contract).',
    keptFor: 'Until you remove the friend, or delete your account.',
  },
  {
    what: 'Profile cards and friendship ranks, only if you are signed in: your cultivator’s name and title, realm and stage, race, path, how many achievements you hold, the element, alignment and gender your portrait is drawn from, and a status you choose from a fixed list (never text you type; your bio stays on your device). Between two friends, a friendship rank (from Acquaintance to Best Friend), worked out from how long you have been friends and how many gifts each of you has sent that the other opened',
    where: 'Supabase. Your card can be seen by your friends. If you join the Heavenly Ranking, the same card can be seen by every visitor to the ranking, with the rest of your entry there. A friendship rank can be seen only by the two of you.',
    why: 'So friends and the other cultivators on the ranking can see who they are dealing with, and how close two friends have become. Ranks give no bonus.',
    basis: 'Necessary to provide a feature you chose to use (contract). Your card on the ranking is under your consent to join it, as above.',
    keptFor: 'Your card until you delete your account; your card on the ranking until you take yourself off it. A rank until you remove the friend or delete your account.',
  },
  {
    what: 'The Supporter Pack, only if you buy it: that your account has it, the shop’s order number and the date, and, only if you choose them, a mark on the Heavenly Ranking and a name on the supporters list.',
    where: 'Supabase. The mark and the name you chose can be seen by every player; the rest only by you. Your card and billing details go to Stripe, never to the game.',
    why: 'So the pack opens on every device you sign in on.',
    basis: 'Necessary to provide what you bought (contract).',
    keptFor: 'As long as your account exists, so the pack stays yours. Change or remove the mark and the name in Settings at any time.',
  },
  {
    what: 'A players’ sect, only if you found or join one: the sect’s name, motto, joining code and realm, its founder’s cultivator name, each member’s cultivator name and realm and when they joined, and what each member gives it: gifts to the hall, pieces handed in for the weekly order, and a place taken on an expedition with the strength the game sent for it',
    where: 'Supabase. An open sect’s name, motto, founder’s name, realm and size can be seen by players looking for one to join; the members and what they gave only by the sect’s own members.',
    why: 'So a sect can be found, joined and run together, its expeditions and orders shared out fairly.',
    basis: 'Necessary to provide a feature you chose to use (contract).',
    keptFor: 'Until you leave the sect or it is disbanded, or you delete your account.',
  },
  {
    what: 'Heaven’s Calamity, only if you strike it: how many times you struck it each week and the share of it you took, under your cultivator’s name if you are on the Heavenly Ranking and as “A cultivator” if not',
    where: 'Supabase. The list of strikers can be seen by every signed-in player.',
    why: 'So everyone fighting the same foe shares one tally, and each striker’s reward can be paid.',
    basis: 'Necessary to provide a feature you chose to use (contract).',
    keptFor: 'The weeks it is fought and claimed, or until you delete your account.',
  },
  {
    what: 'Reminders, only if you switch them on: the address your browser gives for sending this device a notification, with its keys, which reminders you chose, and the reminders waiting to be sent (when, and their short text)',
    where: 'Supabase, which hands each reminder to your browser’s own push service (run by the company that makes your browser) to deliver. The reminder is encrypted for your device on the way.',
    why: 'So the game can tell you a queue, a seclusion or a breakthrough is ready while it is closed.',
    basis: 'Your consent, given by switching reminders on. Switch them off in Settings at any time.',
    keptFor: 'Until you switch reminders off on that device, the push service says the address is gone, or you delete your account.',
  },
  {
    what: 'Receipts for rewards: a short record of each gift, sect goal or sect war reward claimed (its kind, who sent a gift, the week) and which of your cultivators claimed it',
    where: 'Supabase. Only you can see them, through the game.',
    why: 'So a reward is never lost when a tab closes and never paid twice, and so the game can show you a history of what you gave and got.',
    basis: 'Necessary to provide the service (contract).',
    keptFor: 'Until you delete your account.',
  },
  {
    what: 'Sound, music and motion preferences',
    where: 'Your browser only. These never leave your device.',
    why: 'To remember how you like the game to behave.',
    basis: 'Strictly necessary for a feature you chose.',
    keptFor: 'Until you clear your browser storage.',
  },
] as const;

/** Third parties that can see data, and what they do. Keep this list honest and short. */
export const SUBPROCESSORS = [
  { name: 'Supabase', role: 'Accounts, cloud saves, the Heavenly Ranking, friends and gifts, players’ sects, Heaven’s Calamity, reminders, and the anonymous play statistics', link: 'https://supabase.com/privacy' },
  { name: 'Cloudflare', role: 'Serves the website files, and runs the check that you are a person (Turnstile) on the sign-in and account forms only', link: 'https://www.cloudflare.com/privacypolicy/' },
  { name: 'Stripe', role: 'Sells the Supporter Pack as the merchant of record (Managed Payments): takes the payment and handles tax and refunds', link: 'https://stripe.com/privacy' },
] as const;

export const NO_TRACKING_NOTE =
  'There is no advertising, no tracking pixels, no social media embeds and no third-party fonts. ' +
  'The only statistics are the anonymous daily count above, sent only if you said yes, and naming nobody; nothing you do in the game is profiled or sold. ' +
  'This is enforced, not just promised: the site sends a content security policy that tells your browser to refuse any script, frame or connection from anywhere except the game itself, its save server and, on the account forms only, Cloudflare’s check that you are a person. That check looks at your browser to tell people from bots; it is not used for advertising and is never loaded if you play without an account.';

/** The policy sections, in the order they are shown. */
export type LegalSection = 'privacy' | 'storage' | 'terms' | 'payments' | 'accessibility';

export const LEGAL_SECTIONS: { id: LegalSection; label: string }[] = [
  { id: 'privacy', label: 'Privacy' },
  { id: 'storage', label: 'Cookies & storage' },
  { id: 'terms', label: 'Terms' },
  { id: 'payments', label: 'Payments & refunds' },
  { id: 'accessibility', label: 'Accessibility' },
];
