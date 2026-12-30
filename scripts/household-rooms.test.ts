import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

// Who has a place in a sect's room of the Steam world (Household.cs, Appoint). A room that asks for more than twelve
// gives up seats until twelve are left. The hall at the Lamp Names asks for 21, of whom 2 sit: there was never anybody
// left to take, and the game stood still for good. Household.cs needs Unity, so its own lines are read here and run.

const SOURCE = readFileSync(resolve(__dirname, '../unity/AscendantDaoSteam/Assets/Scripts/Game/Household.cs'), 'utf8').replace(/\r\n/g, '\n');
const MOST = Number(/const int MostAtOnce = (\d+);/.exec(SOURCE)![1]);

type Choose = (places: number[], plan: { places: { act: string }[] }, MostAtOnce: number, rnd: { Next: (n: number) => number }, Debug: { Log: () => void }, door: { use: string }, does: string) => number[];

/** The lines between the finding of the places and the first person put in one, as they stand, in this language's words. */
function choosing(): Choose {
  const appoint = SOURCE.slice(SOURCE.indexOf('void Appoint(System.Random rnd)'));
  const from = appoint.indexOf('\n', appoint.indexOf('var places = new List<int>();'));
  const lines = appoint.slice(from, appoint.indexOf('\n            foreach (int i in places)\n'));
  expect(lines, 'the lines that thin a full room out').toContain('places.RemoveAt(k)');
  const said = lines
    .replace(/\/\/.*$/gm, '')
    .replace(/foreach \(int (\w+) in (\w+)\)/g, 'for (const $1 of $2)')
    .replace(/\bint (\w+) =/g, 'let $1 =')
    .replace(/\.Count\b/g, '.length')
    .replace(/\.RemoveAt\((\w+)\)/g, '.splice($1, 1)');
  return new Function('places', 'plan', 'MostAtOnce', 'rnd', 'Debug', 'door', 'does', `${said}\nreturn places;`) as Choose;
}

/** The acts of whoever keeps a place in a room that asks for these. */
function stay(acts: string[]): string[] {
  let asked = 0;
  let seed = 7;
  const Next = (n: number) => {
    if (++asked > 100_000) throw new Error('it goes on looking for ever');
    seed = (seed * 48271) % 2147483647;
    return seed % n;
  };
  const left = choosing()(acts.map((_, i) => i), { places: acts.map((act) => ({ act })) }, MOST, { Next }, { Log: () => {} }, { use: 'hall' }, 'hall');
  return left.map((i) => acts[i]);
}
const many = (act: string, n: number) => Array.from({ length: n }, () => act);

describe('the people of a full room in the Steam world', () => {
  it('are found even where more than twelve have no seat: whoever stands stays, and only seats are given up', () => {
    expect(MOST).toBe(12);
    const lampNames = [...many('meditate', 2), ...many('sit', 2), 'stand', ...many('use', 16)];
    expect(stay(lampNames)).toEqual(lampNames.filter((act) => act !== 'sit'));
    expect(stay(many('stand', 13))).toEqual(many('stand', 13));
  });

  it('are twelve where there are seats enough to give up, and all of them where they are no more than that', () => {
    const refectory = [...many('sit', 13), ...many('stand', 3), 'keep'];
    expect(stay(refectory)).toHaveLength(12);
    expect(stay(refectory).filter((act) => act !== 'sit')).toEqual(['stand', 'stand', 'stand', 'keep']);
    const few = [...many('meditate', 12)];
    expect(stay(few)).toEqual(few);
  });
});
