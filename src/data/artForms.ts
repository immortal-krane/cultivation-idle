import type { TechniqueDef } from './types';

// Changed forms (roadmap stage 61, Later): an art used in earnest, Perfected and landed many times on
// bosses or foes above your realm, offers a changed form of itself. The form is learned beside the
// original, which is kept, and either can go on the belt. A form has the same power over time in a
// different shape: Split strikes twice at half, Gathered once at half again on half again the
// cooldown. Its name in the save is `form:<kind>:<original id>`, so it needs no saving of its own,
// and it shares the original's mastery.

export type FormKind = 'split' | 'gathered';

/** Landed blows on bosses or foes above your realm before an art offers a changed form. */
export const FORM_USES = 200;
/** The mastery tier an art must reach first (Perfection). */
export const FORM_TIER = 3;

export const FORMS: Record<FormKind, { name: string; says: string }> = {
  split: { name: 'Split Form', says: 'twice the blows, each at half' },
  gathered: { name: 'Gathered Form', says: 'one blow at half again, on half again the cooldown' },
};

export function formId(kind: FormKind, baseId: string): string {
  return `form:${kind}:${baseId}`;
}

export function parseForm(id: string): { kind: FormKind; base: string } | null {
  const m = /^form:(split|gathered):(.+)$/.exec(id);
  return m ? { kind: m[1] as FormKind, base: m[2] } : null;
}

/** The original art an id stands for: itself, or the art a form was changed from. */
export function baseArtId(id: string): string {
  return parseForm(id)?.base ?? id;
}

/** The stat counting an art's blows toward its changed form. */
export function formUseKey(id: string): string {
  return `formUse:${baseArtId(id)}`;
}

/** Whether an art can have a changed form at all: one that strikes, of its own. */
export function formable(t: TechniqueDef): boolean {
  return !!t.damageMult && !t.innate && !t.id.startsWith('form:');
}

export function buildForm(id: string, base: (id: string) => TechniqueDef | undefined): TechniqueDef | undefined {
  const p = parseForm(id);
  const b = p ? base(p.base) : undefined;
  if (!p || !b || !formable(b)) return undefined;
  const hits = b.hits ?? 1;
  const t: TechniqueDef =
    p.kind === 'split'
      ? { ...b, hits: hits * 2, damageMult: Math.round((b.damageMult! / 2) * 1000) / 1000 }
      : { ...b, damageMult: Math.round(b.damageMult! * 1.5 * 1000) / 1000, cooldownSec: Math.round(b.cooldownSec * 1.5 * 10) / 10 };
  return { ...t, id, name: `${b.name}: ${FORMS[p.kind].name}`, description: `${b.description ?? ''} Changed in use: ${FORMS[p.kind].says}.`.trim() };
}
