// Every task of the Steam world: the ones below, and those of a place whose words have the owner's yes (Willow Staff Hall, and
// the new places in spots/shipped.ts, which is written from the drafts: spots/list.ts says how a place gets there).
//
// Below are the tasks the owner's lore already asks for (docs/world-plan/LORE-TO-READ.md, every entry approved on 2026-12-24): what
// the orders and the Returning Lamp want done rather than brought. `asks` and `end` are the document's words, held to it by
// doorTask.test.ts; the few others only say how it is done. The other new places' own are never copied here by hand.
import { HALL_TASKS } from '../schools/willowStaffHall';
import { SHIPPED_EVENTS } from '../living/shipped';
import { SHIPPED_TASKS } from '../spots/shipped';
import type { Task } from './types';

const DOWN = { down: 'You set it down. Go back and take it up again.' };
const LEFT = { left: 'You left before the morning. Begin again another time.' };

export const LORE_TASKS: Task[] = [
  {
    id: 'order.ox.stone', title: 'Carry the little stone ox', sub: 'Stone Ox Hall', land: 'kunlun',
    asks: ['A newcomer carries the little stone ox from the gate to the hall, and gives it a drink before taking one.'],
    parts: [{ is: 'marks', marks: [{ id: 'gate' }, { id: 'hall' }, { id: 'water' }], inOrder: true, holding: 'stoneOx', spoilt: DOWN }],
  },
  {
    id: 'order.ox.load', title: 'Carry a load to the high farms', sub: 'Stone Ox Hall', land: 'kunlun', again: true,
    asks: ['Carry a load up to the high farms without setting it down.'],
    parts: [{ is: 'marks', marks: [{ id: 'load' }, { id: 'farms' }], inOrder: true, holding: 'load', spoilt: DOWN }],
  },
  {
    id: 'order.rope.line', title: 'Carry the first line across', sub: 'Long Rope Clans', land: 'southernWilds',
    asks: ['Carry the first line across to a tree that nobody has tied to yet.'],
    parts: [{ is: 'marks', marks: [{ id: 'line' }, { id: 'tree' }], inOrder: true, holding: 'rope', spoilt: { ...DOWN, fell: 'You fell, and the line with you. Begin again from the first tree.' } }],
  },
  {
    id: 'order.reed.night', title: 'Sit through the night', sub: 'White Reed Healers', land: 'willowmere', again: true, when: { hours: [20, 24] },
    asks: ['One night sitting beside somebody who should not wake alone.'],
    parts: [{ is: 'marks', marks: [{ id: 'sit' }, { id: 'morning', hours: [5, 10] }], inOrder: true, spoilt: LEFT }],
  },
  {
    id: 'order.winter.watch', title: 'Keep the night’s watch', sub: 'Winter Seal Hermitage', land: 'frostpeak', again: true, when: { hours: [20, 24] },
    asks: ['One night’s watch while he shuts his eyes.'],
    parts: [{ is: 'marks', marks: [{ id: 'sit' }, { id: 'morning', hours: [5, 10] }], inOrder: true, spoilt: LEFT }],
  },
  {
    id: 'order.barley.field', title: 'Work in the fields', sub: 'Barley Bell Temple', land: 'willowmere', again: true, when: { hours: [6, 18] },
    asks: ['A day’s work in the fields.'],
    parts: [{ is: 'marks', marks: ['row1', 'row2', 'row3', 'row4', 'row5', 'row6'].map((id) => ({ id })), holding: 'hoe' }],
  },
  {
    id: 'order.cloud.string', title: 'Renew the string', sub: 'Plain Cloud Hall', land: 'cloudpiercer', again: true,
    asks: ['Help renew the string, and do not suggest building anything.'],
    parts: [{ is: 'marks', marks: ['court1', 'court2', 'court3', 'court4', 'court5', 'court6', 'court7', 'court8'].map((id) => ({ id })), holding: 'string' }],
  },
  {
    id: 'order.cloud.cup', title: 'Sit until the cup is empty', sub: 'Plain Cloud Hall', land: 'cloudpiercer', again: true,
    asks: ['If you are stuck on a Dao, they ask you to sit until the cup is empty.'],
    parts: [{ is: 'marks', marks: [{ id: 'sit' }, { id: 'empty', after: 60 }], inOrder: true, spoilt: { left: 'You got up before the cup was empty.' } }],
  },
  {
    id: 'order.kite.reel', title: 'Hold the reel', sub: 'Storm Kite Lineage', land: 'cloudpiercer', again: true, when: { sky: ['storm'] },
    asks: ['A steady hand on the reel when the storm arrives.'],
    parts: [{ is: 'marks', marks: [{ id: 'reel' }, { id: 'down', after: 40 }], inOrder: true, holding: 'reel', spoilt: { snapped: 'The line snapped. Begin again.' } }],
  },
  {
    id: 'order.oar.seat', title: 'Take a place at the oars', sub: 'Broken Oar Covenant', land: 'leviathanCoast', again: true,
    asks: ['A place at the oars on a hunt for tide serpents.'],
    parts: [{ is: 'marks', marks: [{ id: 'aboard' }, { id: 'serpents' }, { id: 'home' }], inOrder: true, holding: 'oar', spoilt: { left: 'You left the boat before it came home.' } }],
  },
  {
    id: 'order.pine.message', title: 'Carry a message', sub: 'Crooked Pine Hermits', land: 'kunlun', again: true,
    asks: ['Carry a message between two huts that are not speaking, without improving it.'],
    parts: [{ is: 'marks', marks: [{ id: 'first' }, { id: 'second' }], inOrder: true }],
  },
  {
    id: 'order.scales.parcel', title: 'Carry a sealed parcel', sub: 'Two Scales Trading House', land: 'redDust', again: true,
    asks: ['Carry a sealed parcel to the next land within the days written on it.', 'They will not tell you what is inside. They will tell you what it weighs.'],
    parts: [{ is: 'marks', marks: [{ id: 'parcel' }, { id: 'door' }], inOrder: true, holding: 'parcel', within: 3 * 1440 }],
  },
  {
    id: 'order.nightwater.lent', title: 'Ask after three lent things', sub: 'Nightwater Family', land: 'soulValley',
    asks: ['Find out in Gorgehead what became of three things they lent.'],
    parts: [{ is: 'marks', marks: [{ id: 'first' }, { id: 'second' }, { id: 'third' }] }],
  },
  {
    id: 'order.ink.talisman', title: 'Write at the long table', sub: 'Vermilion Ink Shrine', land: 'ghostlightFens', again: true, when: { hours: [20, 5] },
    asks: ['One talisman written at night at their long table.'],
    parts: [{ is: 'marks', marks: [{ id: 'sit' }, { id: 'written', after: 20 }], inOrder: true, holding: 'brush' }],
  },
  {
    id: 'order.ladle.dish', title: 'Cook while he watches', sub: 'Red Ladle School', land: 'emberWastes',
    asks: ['Cook one dish over a gentle heat while he watches, with your own 2 Ember Root Ginseng. He will eat it whatever happens.'],
    parts: [{ is: 'give', gives: [[{ itemId: 'ember_ginseng', qty: 2 }]] }, { is: 'marks', says: 'Keep the heat gentle until it is done.', marks: [{ id: 'stove' }, { id: 'cooked', after: 30 }], inOrder: true, holding: 'ladle' }],
  },
  {
    id: 'lamp.errand.lastlamp', title: 'The rice at the last lamp', sub: 'The Returning Lamp Soul Sect', land: 'soulValley', when: { hours: [22, 4] },
    asks: ['After ten at night, carry 1 Steamed Spirit Rice from the gate to the last lamp on the road, set it down and walk back. If you speak to anyone on the way, begin again.'],
    parts: [
      { is: 'marks', marks: [{ id: 'gate' }, { id: 'lastLamp' }], inOrder: true, holding: 'riceBowl', spoilt: { spoke: 'You spoke. Begin again from the gate.' } },
      { is: 'give', says: 'Set it down.', gives: [[{ itemId: 'steamed_spirit_rice', qty: 1 }]] },
      { is: 'marks', says: 'Walk back to the gate.', marks: [{ id: 'lastLamp' }, { id: 'gate' }], inOrder: true, spoilt: { spoke: 'You spoke. Begin again from the last lamp.' } },
    ],
    end: 'The lamp you put it under stays lit behind you. The others do not. He wants to hear all of it, from the gate.',
  },
  {
    id: 'lamp.bell.evening', title: 'Ring the large bell', sub: 'The Returning Lamp Soul Sect', land: 'soulValley', again: true, when: { hours: [17, 22], done: ['lamp.errand.clapper'] },
    asks: ['That evening you may ring the large bell.'],
    parts: [{ is: 'marks', marks: [{ id: 'rang' }] }],
  },
];
export const TASKS: Task[] = [...LORE_TASKS, ...HALL_TASKS, ...SHIPPED_TASKS, ...SHIPPED_EVENTS.flatMap((e) => e.tasks ?? [])];
export const TASK_BY_ID = new Map(TASKS.map((t) => [t.id, t]));
