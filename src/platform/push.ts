import type { Reminder, ReminderKind } from '../engine/systems/reminders';
import { supabase } from './supabase';

/**
 * Reminders when the game is closed (roadmap stage 44, release 4; supabase/migrations/022_push_reminders.sql).
 * Off unless the player switches them on, one device at a time. This device's browser push
 * subscription goes to the server with the kinds wanted; as the game goes out of sight it hands over
 * the times it foresees (systems/reminders.ts), and coming back clears them. The server's job
 * (supabase/functions/send-reminders) sends each push as it comes due; public/push-sw.js shows it.
 *
 * Web only, signed in, and only once the owner has made the VAPID key (VITE_PUSH_PUBLIC_KEY).
 */

const PUSH_KEY = (import.meta.env.VITE_PUSH_PUBLIC_KEY as string | undefined) || null;
const URL_ = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const ANON = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

/** Whether this build and this browser can have reminders at all. */
export function pushAvailable(): boolean {
  return !!PUSH_KEY && !!supabase && typeof window !== 'undefined' && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
}

/** The VAPID key as the browser wants it. */
export function keyBytes(base64url: string): Uint8Array<ArrayBuffer> {
  const pad = '='.repeat((4 - (base64url.length % 4)) % 4);
  const raw = atob((base64url + pad).replace(/-/g, '+').replace(/_/g, '/'));
  const out = new Uint8Array(new ArrayBuffer(raw.length));
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

async function worker(): Promise<ServiceWorkerRegistration> {
  // The worker registers after the page loads; a few seconds is plenty, and never forever.
  return Promise.race([
    navigator.serviceWorker.ready,
    new Promise<never>((_, no) => setTimeout(() => no(new Error('The game’s offline helper is not running. Reload the page and try again.')), 8000)),
  ]);
}

async function rpc(fn: string, args: Record<string, unknown>): Promise<void> {
  if (!supabase) throw new Error('Reminders need a cloud account.');
  let error: { code?: string; message: string } | null;
  try {
    ({ error } = await supabase.rpc(fn, args));
  } catch (e) {
    error = { message: (e as Error).message };
  }
  if (error) {
    if (error.code === 'PGRST202' || /could not find the function/i.test(error.message)) throw new Error('Reminders are not open yet.');
    throw new Error('The server could not be reached. Try again in a moment.');
  }
}

/** Every kind the server takes (migration 024), so a subscription can ask for each one. */
const ALL_KINDS: ReminderKind[] = ['queue', 'seclusion', 'breakthrough', 'opening', 'gift', 'expedition', 'sectWar'];
export const wanted = (kinds: Partial<Record<ReminderKind, boolean>>) => ALL_KINDS.filter((k) => kinds[k] !== false);

/** The server (migration 024, set_push_schedule) keeps the first ten entries it is given, all kinds together. */
export const SCHEDULE_LIMIT = 10;
/** Queue, seclusion and breakthrough go first (one of each at most), so openings get what is left. */
export const OPENING_LIMIT = SCHEDULE_LIMIT - 3;
const PRIORITY: ReminderKind[] = ['seclusion', 'queue', 'breakthrough', 'opening'];

/**
 * Order the foreseen times by what matters most and cut them to what the server will keep, so what
 * the player is told matches what is delivered. Within a kind, soonest first.
 */
export function fitSchedule(items: Reminder[]): { send: Reminder[]; dropped: Reminder[] } {
  const rank = (k: ReminderKind) => {
    const i = PRIORITY.indexOf(k);
    return i < 0 ? PRIORITY.length : i;
  };
  const sorted = [...items].sort((a, b) => rank(a.kind) - rank(b.kind) || a.at - b.at);
  return { send: sorted.slice(0, SCHEDULE_LIMIT), dropped: sorted.slice(SCHEDULE_LIMIT) };
}

// The kinds last saved to the server from this device, so a subscription saved under an older list is
// saved again, quietly, on the next visit.
const SAVED_KINDS_KEY = 'ascendant-dao.reminder-kinds-saved';
const savedKinds = (): string | null => {
  try {
    return localStorage.getItem(SAVED_KINDS_KEY);
  } catch {
    return null;
  }
};
const rememberKinds = (list: ReminderKind[] | null) => {
  try {
    if (list) localStorage.setItem(SAVED_KINDS_KEY, list.join(','));
    else localStorage.removeItem(SAVED_KINDS_KEY);
  } catch {
    /* storage may be blocked */
  }
};

/**
 * If this device is already subscribed and allowed, send the server the full current list when it
 * differs from the last one sent. Never asks the browser for anything; false on any failure.
 */
export async function syncReminderKinds(kinds: Partial<Record<ReminderKind, boolean>>): Promise<boolean> {
  if (!pushAvailable() || Notification.permission !== 'granted') return false;
  const list = wanted(kinds);
  if (savedKinds() === list.join(',')) return true;
  try {
    const sub = await (await worker()).pushManager.getSubscription();
    if (!sub) return false;
    const json = sub.toJSON();
    await rpc('save_push_subscription', { sub_endpoint: sub.endpoint, sub_p256dh: json.keys?.p256dh ?? '', sub_auth: json.keys?.auth ?? '', wanted: list });
    rememberKinds(list);
    return true;
  } catch {
    return false;
  }
}

/**
 * Switch reminders on for this device, or send it new kinds. Asks the browser first, so it must come
 * from the player's click. Throws with what to say when it cannot.
 */
export async function enableReminders(kinds: Partial<Record<ReminderKind, boolean>>): Promise<void> {
  if (!pushAvailable()) throw new Error('This browser cannot have reminders.');
  const permission = await Notification.requestPermission();
  if (permission !== 'granted') throw new Error('Your browser has not allowed notifications for this game. Allow them in its settings for this site.');
  const reg = await worker();
  const sub = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(PUSH_KEY!) }));
  const json = sub.toJSON();
  await rpc('save_push_subscription', { sub_endpoint: sub.endpoint, sub_p256dh: json.keys?.p256dh ?? '', sub_auth: json.keys?.auth ?? '', wanted: wanted(kinds) });
  rememberKinds(wanted(kinds));
  endpoint = sub.endpoint;
}

/** Switch them off for this device: here and on the server. */
export async function disableReminders(): Promise<void> {
  if (!pushAvailable()) return;
  const sub = await (await worker()).pushManager.getSubscription();
  if (!sub) return;
  // The server first: with the subscription still here, a failed attempt can be tried again. Either
  // failing is thrown, so the switch never shows off while this device could still be sent to.
  try {
    await rpc('drop_push_subscription', { sub_endpoint: sub.endpoint });
  } catch (e) {
    throw new Error(`Reminders are still on: ${(e as Error).message}`, { cause: e });
  }
  let gone = false;
  try {
    gone = await sub.unsubscribe();
  } catch {
    gone = false;
  }
  if (!gone) throw new Error('Reminders are still on: this browser would not let go of the subscription.');
  rememberKinds(null);
  endpoint = null;
  token = null;
}

// What the hand-over needs, read while the page is in sight: when it goes, there is no time to ask.
let endpoint: string | null = null;
let token: string | null = null;

/** Read this device's subscription and the sign-in, ready for the next hand-over. */
export async function primeReminders(): Promise<void> {
  if (!pushAvailable()) return;
  try {
    endpoint = (await (await worker()).pushManager.getSubscription())?.endpoint ?? null;
    token = (await supabase!.auth.getSession()).data.session?.access_token ?? null;
  } catch {
    endpoint = null;
    token = null;
  }
}

/**
 * Hand the server the times foreseen, replacing the last ones; an empty list clears them. Sent with
 * `keepalive`, so it still goes when the page is closing.
 */
export function sendSchedule(items: Reminder[]): Promise<boolean> {
  if (!endpoint || !token || !URL_ || !ANON) return Promise.resolve(false);
  return fetch(`${URL_}/rest/v1/rpc/set_push_schedule`, {
    method: 'POST',
    keepalive: true,
    headers: { 'Content-Type': 'application/json', apikey: ANON, Authorization: `Bearer ${token}` },
    body: JSON.stringify({ sub_endpoint: endpoint, items: fitSchedule(items).send }),
  }).then(
    (r) => r.ok,
    () => false,
  );
}
