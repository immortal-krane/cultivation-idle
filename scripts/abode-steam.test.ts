// One piece of a cultivator's furniture, carried between the website and the Steam client's port of the
// placing rules (steam/abode/AbodeEdit.cs) through a disposable save file, the way an account row
// carries it (withCloudSum). The website places and turns a lantern; Steam moves and turns it; the
// website opens it and finds it there, the same way round, with the same count in the Storage Ring,
// and the checksum Steam wrote accepted; then the website moves it back and Steam reads that.
//
//   STEAM_CORE=<the Steam project's Assets/Scripts/Core> npm run abode-steam
//
// Needs the .NET SDK and the Steam core's source; skipped without them.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { DECOR_BY_KIND } from '../src/data/abodeRooms';
import { newSimGame } from '../src/engine/balance/sim';
import { upgradeRaw, withCloudSum } from '../src/engine/save';
import type { GameState } from '../src/engine/state';
import { roomPieces } from '../src/engine/systems/furniture';
import { addItem, itemCount } from '../src/engine/systems/inventory';

const ROOT = resolve(__dirname, '..');
const CORE = process.env.STEAM_CORE ?? '';
const PROJECT = join(ROOT, 'steam/abode/Tests');
const ready = import.meta.env.MODE === 'steam' && !!CORE && existsSync(join(CORE, 'Json.cs'));

const steam = (...args: string[]) =>
  execFileSync('dotnet', ['run', '--project', PROJECT, `-p:SteamCore=${CORE}`, '--', ...args], { encoding: 'utf8', timeout: 240_000 }).trim();
const lantern = DECOR_BY_KIND.lantern!.itemId;
const own = (s: GameState) => roomPieces(s, 'hall').filter((p) => p.own);

describe.runIf(ready)('a cave abode piece between the website and Steam', () => {
  it('goes there and back, in the same place, the same way round, with the ring unchanged', () => {
    // ABODE_STEAM_OUT keeps the files, for opening in the Unity editor afterwards.
    const dir = process.env.ABODE_STEAM_OUT ?? mkdtempSync(join(tmpdir(), 'abode-steam-'));
    const shared = join(ROOT, 'shared');
    // The website: two lanterns bought, one placed and turned.
    const g = newSimGame(3);
    addItem(g.state, lantern, 2);
    expect(g.placeFurniture('hall', lantern, 3, -1.5, Math.PI / 2)).toBe(true);
    const web1 = join(dir, 'web1.json');
    writeFileSync(web1, JSON.stringify(withCloudSum(g.state)));
    const index = roomPieces(g.state, 'hall').findIndex((p) => p.own);

    // Steam: the same piece moved across the hall and turned a half turn.
    const steam1 = join(dir, 'steam1.json');
    expect(steam('move', shared, web1, `hall:${index}`, '-4', '-1.5', String(Math.PI), steam1)).toMatch(/^MOVED/);
    // A spot the website refuses, Steam refuses with the same words.
    let said = '';
    try {
      steam('move', shared, web1, `hall:${index}`, '0', '-3.8', '0', join(dir, 'no.json'));
    } catch (e) {
      said = String((e as { stdout?: string }).stdout ?? '');
    }
    expect(said.trim()).toBe('REFUSED It would block the doorway.');
    expect(existsSync(join(dir, 'no.json'))).toBe(false);

    // The website opens what Steam wrote, as an account row.
    const back = upgradeRaw(JSON.parse(readFileSync(steam1, 'utf8')), 'cloud');
    expect(back.edited, 'the checksum Steam wrote was not accepted').toBeFalsy();
    expect(own(back)).toEqual([{ kind: 'lantern', x: -4, z: -1.5, rot: Math.PI, own: true }]);
    expect(itemCount(back, lantern)).toBe(1);
    expect(roomPieces(back, 'hall').length).toBe(roomPieces(g.state, 'hall').length);

    // The website moves it back; Steam reads it where the website put it, mirrored into Unity's room.
    g.state = back;
    g.invalidate();
    expect(g.moveFurniture('hall', index, 3, -1.5, Math.PI / 2)).toBe(true);
    const web2 = join(dir, 'web2.json');
    writeFileSync(web2, JSON.stringify(withCloudSum(g.state)));
    const shown = JSON.parse(steam('show', shared, web2, 'hall')) as { kind: string; own?: boolean; x: number; z: number; rot: number; unity: string; stored: number }[];
    const mine = shown.filter((p) => p.own);
    expect(mine).toHaveLength(1);
    expect(mine[0]).toMatchObject({ kind: 'lantern', x: 3, z: -1.5, rot: Math.PI / 2, unity: '-3,-1.5 yaw -90', stored: 1 });
  }, 600_000);
});
