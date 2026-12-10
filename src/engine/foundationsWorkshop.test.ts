import { describe, expect, it } from 'vitest';
import { puppetItemId } from '../data/puppets';
import { Game } from './game';
import { createInitialState } from './state';
import { ANSWER_SELF } from './systems/abode';
import { eggFacilityGap, improvementHomeLine, improvementHomes, puppetPostNote } from './systems/foundationsWorkshop';
import { addItem } from './systems/inventory';

// The Foundations audit, 8 Dec 2026: forging and enchanting say whose an improvement is, puppet posts
// say who stands where before you change them, and an egg with no Beast Pen says where to go.

function game(): Game {
  const g = new Game(createInitialState(5, 0), 'test');
  g.state.created = true;
  g.state.player.realm = 10;
  return g;
}

describe('the Foundations audit, 8 Dec 2026', () => {
  it('says a forged stat goes with the piece and runes and glyphs stay with the slot', () => {
    const s = game().state;
    s.equipment.weapon = 'iron_sword@edge3r2';
    s.refinement.weapon = 4;
    s.enchantments.weapon = ['glyph_keen_1', null];
    const homes = improvementHomes(s, 'weapon');
    expect(homes.find((h) => h.label.startsWith('forged'))?.home).toBe('item');
    expect(homes.find((h) => h.label === 'refinement +4')?.home).toBe('slot');
    expect(homes.filter((h) => h.home === 'slot')).toHaveLength(2);
    expect(improvementHomeLine(s, 'weapon')).toMatch(/^Goes with the piece if you swap it: forged Keen\. Stays with the slot whatever you wear: refinement \+4, /);
    expect(improvementHomeLine(s, 'robe')).toBe('Nothing worked into it yet.');
  });

  it('shows where each puppet is posted and what taking one off the gate costs', () => {
    const s = game().state;
    s.abode.rooms.puppetWorkshop = 5;
    const general = puppetItemId('immortalGeneral');
    const colossus = puppetItemId('primevalColossus');
    s.puppets.combat = general;
    s.invasion.guard = colossus;
    s.abode.answer = ANSWER_SELF;
    const gate = puppetPostNote(s, { kind: 'gate' });
    expect(gate.now).toBe('Now: Primeval Colossus, warden at the town gates. Taking it off leaves the town gates with no warden: a siege nobody meets is lost.');
    expect(gate.elsewhere).toContain('Immortal General Puppet, fighting beside you');
    // Answering raids yourself is no puppet post; an empty post says only where the others are.
    const abode = puppetPostNote(s, { kind: 'abode' });
    expect(abode.now).toBeNull();
    expect(abode.elsewhere).toContain('warden at the town gates');
    // Workers are listed apart from combat puppets.
    expect(puppetPostNote(s, { kind: 'worker', slot: 0 }).elsewhere).toBeNull();
  });

  it('sends an egg with no Beast Pen to the pen, and a busy one to the incubators', () => {
    const s = game().state;
    addItem(s, 'egg_jadeRabbit', 1);
    s.tutorial.announced.push('abode', 'skill:beastTaming');
    const none = eggFacilityGap(s, 'egg_jadeRabbit');
    expect(none?.page).toBe('abode');
    expect(none?.focus).toBe('room:beastPen');
    expect(none?.why).toContain('no Beast Pen');
    s.abode.rooms.beastPen = 1;
    expect(eggFacilityGap(s, 'egg_jadeRabbit')).toBeNull();
    s.beasts.incubators[0] = { eggItem: 'egg_jadeRabbit', progressSec: 0 };
    expect(eggFacilityGap(s, 'egg_jadeRabbit')?.page).toBe('skill:beastTaming');
    expect(eggFacilityGap(s, 'iron_sword')).toBeNull();
  });
});
