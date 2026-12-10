import { isSupporter } from '../engine/supporter';
import { upgradeRaw, withCloudSum } from '../engine/save';
import { SAVE_VERSION, type GameState } from '../engine/state';
import { supabase } from './supabase';

const TABLE = 'saves';

export interface SaveMeta {
  name: string;
  realm: number;
  stage: number;
  playSec: number;
  /** Epoch ms of the last write. */
  updatedAt: number;
}

/** One character on the account, as the roster shows it. */
export interface SlotSummary extends SaveMeta {
  slot: number;
  /** True when this row only exists on this device and has not reached the account yet. */
  localOnly?: boolean;
}

export const MAX_SLOTS = 6;
/** Cultivators an account can hold now: more for a supporter (engine/supporter.ts). The table allows ten. */
export const SUPPORTER_SLOTS = 8;
export const maxSlots = (): number => (isSupporter() ? SUPPORTER_SLOTS : MAX_SLOTS);

export interface CloudSave {
  state: GameState;
  meta: SaveMeta;
  /** The row's `updated_at` exactly as the server wrote it: which version of the character this is. */
  stamp: string;
}

export function localMeta(state: GameState): SaveMeta {
  return {
    name: state.player.name,
    realm: state.player.realm,
    stage: state.player.stage,
    playSec: state.playSec,
    updatedAt: state.lastUpdate,
  };
}

/**
 * The account turned this device's sign-in away (HTTP 401): it ran out, and renewing it failed, so
 * nothing this device plays reaches the account until the player signs in again. Before this it was
 * one more quiet "Sync failed", and a device played on for hours while every write was refused; the
 * other device then found the account unchanged, kept its own copy, and those hours looked written
 * over (slotherer, work and home PCs, 2026-12-10; 838 refused writes in four hours on another account).
 */
export const SIGN_IN_LOST_NOTE =
  'Your sign-in on this device has run out, so your progress is NOT reaching your account. It is safe on this device. Sign out and sign in again to send it up.';

export class SignInLost extends Error {
  constructor() {
    super(SIGN_IN_LOST_NOTE);
    this.name = 'SignInLost';
  }
}

/** A refused sign-in is its own failure; any other is thrown as it came. */
function check(error: unknown, status: number): void {
  if (status === 401) throw new SignInLost();
  if (error) throw error;
}

function client() {
  if (!supabase) throw new Error('Cloud accounts are not configured.');
  return supabase;
}

export async function fetchCloudSave(userId: string, slot = 0): Promise<CloudSave | null> {
  const { data, error, status } = await client()
    .from(TABLE)
    .select('data, updated_at')
    .eq('user_id', userId)
    .eq('slot', slot)
    .maybeSingle();
  check(error, status);
  if (!data) return null;
  const state = upgradeRaw(data.data, 'cloud');
  return { state, meta: { ...localMeta(state), updatedAt: new Date(data.updated_at).getTime() }, stamp: data.updated_at as string };
}

/** Which version of the character the account holds, without fetching it: null when it holds none. */
export async function fetchCloudStamp(userId: string, slot = 0): Promise<string | null> {
  const { data, error, status } = await client().from(TABLE).select('updated_at').eq('user_id', userId).eq('slot', slot).maybeSingle();
  check(error, status);
  return (data?.updated_at as string | undefined) ?? null;
}

/** A write that landed, and the version it made; or one refused because another device wrote first. */
export type PushResult = { ok: true; stamp: string; at: number } | { ok: false };

/**
 * Write the character up over the version this device last saw (`base`, null for a character the
 * account does not hold yet), and report when the SERVER says that happened.
 *
 * Only over that version: if another device has written since, nothing is written and the result
 * says so, and the caller decides which copy to keep (platform/syncRules.ts). An upsert here used to
 * land on top of whatever was there, so a device left open overwrote the play of another.
 *
 * `updated_at` decides which copy survives a conflict, so it must not be this machine's opinion of
 * the time. A device with a slow clock would lose every conflict it should win, and the losing copy
 * is the one that gets overwritten. `supabase/migrations/002_server_updated_at.sql` puts a trigger
 * on the column; this reads back what the trigger wrote.
 *
 * A client timestamp is still SENT, and that is deliberate. With the trigger in place it is
 * overwritten and ignored. Without it — a project that has not run 002 yet — it is the only thing
 * that moves the column at all, and dropping it would freeze `updated_at` at whatever the first
 * insert wrote and make the cloud copy look permanently stale. So this is safe before the
 * migration and correct after it, in either order.
 */
export async function pushCloudSave(userId: string, state: GameState, slot: number, base: string | null): Promise<PushResult> {
  const row = {
    user_id: userId,
    slot,
    // With its checksum over sorted keys (engine/save.ts, cloudSum): JSONB keeps its own key order.
    data: withCloudSum(state),
    save_version: SAVE_VERSION,
    character_name: state.player.name,
    realm: state.player.realm,
    stage: state.player.stage,
    play_sec: state.playSec,
    updated_at: new Date().toISOString(),
  };
  const { data, error, status } =
    base === null
      ? await client().from(TABLE).insert(row).select('updated_at')
      : await client().from(TABLE).update(row).eq('user_id', userId).eq('slot', slot).eq('updated_at', base).select('updated_at');
  // Another device made this character on the account first.
  if (error?.code === '23505') return { ok: false };
  check(error, status);
  const stamp = (data?.[0]?.updated_at as string | undefined) ?? null;
  if (!stamp) return { ok: false };
  const at = new Date(stamp).getTime();
  return { ok: true, stamp, at: Number.isFinite(at) ? at : Date.now() };
}

export async function deleteCloudSave(userId: string, slot = 0): Promise<void> {
  const { error } = await client().from(TABLE).delete().eq('user_id', userId).eq('slot', slot);
  if (error) throw error;
}

/**
 * Every character on the account. This is the authority for the roster: characters belong to the
 * email, not to the device that happened to create them.
 */
export async function listCloudSaves(userId: string): Promise<SlotSummary[]> {
  const { data, error } = await client()
    .from(TABLE)
    .select('slot, character_name, realm, stage, play_sec, updated_at')
    .eq('user_id', userId)
    .order('slot');
  if (error) throw error;
  return (data ?? []).map((r) => ({
    slot: r.slot as number,
    name: (r.character_name as string | null) ?? 'Unnamed',
    realm: (r.realm as number) ?? 0,
    stage: (r.stage as number) ?? 0,
    playSec: (r.play_sec as number) ?? 0,
    updatedAt: new Date(r.updated_at as string).getTime(),
  }));
}

/** The lowest slot number not in use, or null when the account is full. */
export function firstFreeSlot(taken: SlotSummary[]): number | null {
  const used = new Set(taken.map((t) => t.slot));
  for (let i = 0; i < maxSlots(); i++) if (!used.has(i)) return i;
  return null;
}
