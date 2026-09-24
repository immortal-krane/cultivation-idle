import { upgradeRaw } from '../engine/save';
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

export interface CloudSave {
  state: GameState;
  meta: SaveMeta;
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

function client() {
  if (!supabase) throw new Error('Cloud accounts are not configured.');
  return supabase;
}

export async function fetchCloudSave(userId: string, slot = 0): Promise<CloudSave | null> {
  const { data, error } = await client()
    .from(TABLE)
    .select('data, updated_at')
    .eq('user_id', userId)
    .eq('slot', slot)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const state = upgradeRaw(data.data);
  return { state, meta: { ...localMeta(state), updatedAt: new Date(data.updated_at).getTime() } };
}

/**
 * Write the character up, and report when the SERVER says that happened.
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
export async function pushCloudSave(userId: string, state: GameState, slot = 0): Promise<number> {
  const { data, error } = await client()
    .from(TABLE)
    .upsert(
      {
        user_id: userId,
        slot,
        data: state,
        save_version: SAVE_VERSION,
        character_name: state.player.name,
        realm: state.player.realm,
        stage: state.player.stage,
        play_sec: state.playSec,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id,slot' },
    )
    .select('updated_at')
    .maybeSingle();
  if (error) throw error;
  const at = data?.updated_at ? new Date(data.updated_at as string).getTime() : NaN;
  return Number.isFinite(at) ? at : Date.now();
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
  for (let i = 0; i < MAX_SLOTS; i++) if (!used.has(i)) return i;
  return null;
}
