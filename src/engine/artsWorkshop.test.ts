import { describe, expect, it } from 'vitest';
import { FORM_USES, formId, formUseKey } from '../data/artForms';
import { MASTERY_TIERS, TECHNIQUE_LIST, TECHNIQUES } from '../data/combat';
import { createdArtId, parseCreatedArt } from '../data/createdArts';
import { ITEMS } from '../data/items';
import { parseSlip, SLIP_HEAD_START, slipId } from '../data/jadeSlips';
import { newSimGame } from './balance/sim';
import { formsOffered, learnForm, ownArts, slipBlocker, writeSlip } from './systems/artForms';
import { masteryUses } from './systems/combat';
import { addItem, readManual } from './systems/inventory';

// The rest of stage 61: the Forbidden Technique workshop, changed forms and jade slips.

describe('the Forbidden Technique workshop', () => {
  const plain = createdArtId('qiang', 'lightning', 'spear');
  it('keeps the drawback and the extra in the art name, so nothing new is saved', () => {
    const id = createdArtId('qiang', 'lightning', 'spear', { drawback: 'blood', extra: 'harder' });
    expect(parseCreatedArt(id)).toMatchObject({ a: 'lightning', b: 'spear', trade: { drawback: 'blood', extra: 'harder' } });
    expect(parseCreatedArt(`${plain}~nonsense.harder`)).toBeNull();
  });

  it('names it Forbidden only when it costs vitality', () => {
    const blood = TECHNIQUES[createdArtId('qiang', 'lightning', 'spear', { drawback: 'blood', extra: 'harder' })]!;
    const qi = TECHNIQUES[createdArtId('qiang', 'lightning', 'spear', { drawback: 'qi', extra: 'harder' })]!;
    expect(blood.name.startsWith('Forbidden ')).toBe(true);
    expect(blood.hpCostPct).toBe(5);
    expect(qi.name.startsWith('Forbidden')).toBe(false);
    expect(qi.qiCost).toBe(TECHNIQUES[plain]!.qiCost * 2);
  });

  it('each drawback buys exactly its extra', () => {
    const base = TECHNIQUES[plain]!;
    const harder = TECHNIQUES[createdArtId('qiang', 'lightning', 'spear', { drawback: 'slow', extra: 'harder' })]!;
    const hold = TECHNIQUES[createdArtId('qiang', 'lightning', 'spear', { drawback: 'slow', extra: 'hold' })]!;
    expect(harder.damageMult).toBeCloseTo(base.damageMult! * 1.2, 2);
    expect(harder.cooldownSec).toBeCloseTo(base.cooldownSec * 1.5, 1);
    expect(hold.stunSec).toBeCloseTo((base.stunSec ?? 0) + 1, 5);
  });
});

describe('changed forms', () => {
  const art = TECHNIQUE_LIST.find((t) => t.damageMult && !t.innate && (t.hits ?? 1) === 1)!;

  it('keep the power over time in a new shape', () => {
    const split = TECHNIQUES[formId('split', art.id)]!;
    const gathered = TECHNIQUES[formId('gathered', art.id)]!;
    expect(split.hits).toBe(2);
    expect(split.damageMult! * 2).toBeCloseTo(art.damageMult!, 2);
    expect(gathered.damageMult! / gathered.cooldownSec).toBeCloseTo(art.damageMult! / art.cooldownSec, 1);
  });

  it('are offered only to a Perfected art used in earnest, and keep the original', () => {
    const g = newSimGame(3);
    const s = g.state;
    s.player.learnedTechniques.push(art.id);
    expect(formsOffered(s, art)).toEqual([]);
    s.techniqueMastery[art.id] = MASTERY_TIERS[3].uses;
    expect(formsOffered(s, art)).toEqual([]);
    s.stats[formUseKey(art.id)] = FORM_USES;
    expect(formsOffered(s, art)).toEqual(['split', 'gathered']);
    expect(learnForm(g, art.id, 'split')).toBe(true);
    expect(s.player.learnedTechniques).toContain(art.id);
    expect(ownArts(s).map((t) => t.id)).toContain(formId('split', art.id));
    expect(formsOffered(s, art)).toEqual(['gathered']);
    // The form shares the original's mastery.
    expect(masteryUses(s, formId('split', art.id))).toBe(masteryUses(s, art.id));
  });
});

describe('jade slips', () => {
  const art = TECHNIQUE_LIST.find((t) => t.damageMult && !t.innate)!;

  it('carry the art and the maker in their name', () => {
    const id = slipId(art.id, 'Lin <Yuan>');
    expect(parseSlip(id)).toEqual({ art: art.id, maker: 'Lin Yuan' });
    expect(ITEMS[id]?.teaches).toEqual({ kind: 'technique', id: art.id });
    expect(ITEMS[id]?.name).toContain(art.name);
  });

  it('are written from a Perfected art, and teach it with a head start but not the mastery', () => {
    const g = newSimGame(3);
    const s = g.state;
    s.player.learnedTechniques.push(art.id);
    expect(slipBlocker(s, art)).not.toBeNull();
    s.techniqueMastery[art.id] = MASTERY_TIERS[3].uses;
    addItem(s, 'spirit_jade', 3);
    addItem(s, 'spirit_ink', 2);
    expect(slipBlocker(s, art)).toBeNull();
    const id = writeSlip(g, art.id)!;
    expect(id).toBeTruthy();

    const reader = newSimGame(4);
    reader.state.player.learnedTechniques = reader.state.player.learnedTechniques.filter((x) => x !== art.id);
    delete reader.state.techniqueMastery[art.id];
    addItem(reader.state, id, 1);
    readManual(reader, id);
    expect(reader.state.player.learnedTechniques).toContain(art.id);
    expect(reader.state.techniqueMastery[art.id]).toBe(SLIP_HEAD_START);
  });
});
