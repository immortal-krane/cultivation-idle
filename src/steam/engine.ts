// The website's engine, as the Steam client runs it (docs/STEAM-UNITY-PLAN.md, "Phase 2B").
//
// One engine, two shells: this adds no rule of its own. It opens a cultivator the way the page's session
// does (platform/session.ts: the row read and migrated, the time away caught up in slices, the day
// settled), presses the same commands a page's buttons press, and hands back the row to save. What the
// player reads on Steam is worked out here too, from the same data the pages read, so the two cannot
// tell different stories. Text in, text out: the host (C#) passes strings and numbers only.
//
// Built into one script by scripts/build-steam-engine.mjs; global name `AscendantEngine`.
import { said, STORAGE_KEY } from './shims';
import { arrangeHome, homeView, type Arranging } from './abode';
import { attempt, breakthroughPanel, breakthroughShort, pickPill } from './breakthrough';
import { attemptDao, contemplate as sitWith, daoList, daoOne, daoShort, pickCatalyst } from './dao';
import { actionWhenClosed, craftPage, forgetPlaces, heat as setHeat, leavePlace, placeShort, placeView, useMade, workAt } from './places';
import { byArray, byRoad, landPage, mapShort } from './travel';
import { mapGuide } from './mapMarks';
import { mapWords as wordsOfMap } from './mapWords';
import { calmFoe, castAt, foeStrikes, forgetHunt, huntGround, huntShort, leaveGround, strikeFoe } from './hunts';
import { terrorHabit } from './terror';
import { folkIn, folkNear, folkPress, folkReach, folkUse, forgetFolk } from './folk';
import { spotsNow } from './doorSpot';
import { handMore, landMore } from './clientMore';
import { taskInHand } from './doorTask';
import { button, came } from './page';
import { steamWords } from './words';
import type { DaoId } from '../data/daos';
import { PATHS } from '../data/combat';
import { ITEMS } from '../data/items';
import { MANUALS, STARTER_MANUALS } from '../data/manuals';
import { RANKED_BY_ID } from '../data/physiqueRanks';
import { realmStageName } from '../data/realms';
import { ELEMENT_INFO, ROOT_GRADES } from '../data/roots';
import { SKILL_ACTIONS } from '../data/skills';
import { WALK_DAY_SEC } from '../data/time';
import { MARTIAL_PATHS, type MartialPathId } from '../data/types';
import { UNLOCK_BY_KEY } from '../data/unlocks';
import { Game, type CatchUpRun } from '../engine/game';
import { amount } from '../engine/numText';
import { newSeed } from '../engine/rng';
import { upgradeRaw, withCloudSum } from '../engine/save';
import { createInitialState, SAVE_VERSION, type GameState } from '../engine/state';
import { activityLabel } from '../engine/systems/away';
import { CHARACTER_NAME_MAX, ROOT_REROLLS, rollBirthRoot, rollPhysique } from '../engine/systems/character';
import { lapSeconds, qiPerLap, timeToNext } from '../engine/systems/circulation';
import { currentRequirement, isAtBottleneck, manualCompatibility } from '../engine/systems/cultivation';
import { luckLabel, rollInnateLuck } from '../engine/systems/luck';
import { raceChoices } from '../engine/systems/races';
import { canPerform, effectiveInterval, isSkillCapped, nextLevelEta, skillLevel } from '../engine/systems/skills';
import { isUnlocked } from '../engine/systems/tutorial';
import { xpForLevel } from '../engine/xp';
import { calendar } from '../engine/systems/time';
import { festivalNow } from '../engine/systems/festivals';
import { wallClock } from '../engine/clock';
import { fateSummary, wandererWords } from '../ui/fate';
import { LAND } from '../world3d/regions';
import { weatherAt } from '../world3d/sky';

/** The first work the Steam client offers beside cultivating: Spirit Grass, the first pill's herb. */
const GATHER = 'gather_spirit_grass';
const FIRST_PILL = 'brew_qi_gathering';

let game: Game | null = null;
let run: CatchUpRun | null = null;
let wantsSave = false;
/** The last card that could be written (view). */
let card = '';

type Raw = Record<string, unknown>;

function need(): Game {
  if (!game) throw new Error('No cultivator is open.');
  return game;
}

// ---- The engine's edge. The client runs the cultivator and every call here on one thread, and an error that gets out of a call
// ends that thread for the rest of the visit (EngineHost.cs, Run). So none gets out of a call made while a life is being lived.
// Three still do: `row`, which must give a whole save or none, and the opening of a cultivator or of a birth, where there is
// nothing yet to go on with. The client catches the first by itself and tells of the others.

/** What has gone wrong with this cultivator open: a call that is asked for four times a second says the same thing once. */
const failed = new Set<string>();
const LOST = 'Something went wrong there, and nothing of it was kept.';

/**
 * Do what was asked. When it throws, what it had half done is undone, what went wrong is kept for the client's log
 * (takeSaid), and `otherwise` answers. `reads`: it only reads, so there is nothing to undo.
 */
function safe<T>(name: string, otherwise: T | (() => T), run: () => T, reads = false, at = ''): T {
  const g = game;
  const before = g && !reads ? JSON.stringify(g.state) : '';
  const asked = wantsSave;
  try {
    return run();
  } catch (e) {
    if (g && before) {
      g.state = JSON.parse(before) as GameState;
      g.invalidate();
      forgetFolk();
      wantsSave = asked;
    }
    const what = `${name}${at && ` ${at}`}: ${e instanceof Error ? e.message : String(e)}`;
    if (!failed.has(what)) console.error(`Exception: ${name} failed, and was undone${at && `: ${at}`}`, e); // "Exception" is the word the checks count in the client's log
    failed.add(what);
    return typeof otherwise === 'function' ? (otherwise as () => T)() : otherwise;
  }
}
/** A press with no words of its own to answer with: when it fails, the Chronicle says so. */
function press(name: string, run: () => void): void {
  if (game?.state.legacy.ending && !['dismissAway', 'ungrounded', 'calm'].includes(name)) return; // a life that is over does nothing more: the next is chosen on the website. What only puts something away still does
  safe(name, () => game?.log(LOST, 'warning'), run);
}
/** What was tried and what came of it, or empty when it could not be tried or went wrong. */
function tried(name: string, attempted: () => object | null): string {
  if (game?.state.legacy.ending) return '';
  return safe(name, () => { game?.log(LOST, 'warning'); return ''; }, () => {
    const told = attempted();
    if (told) wantsSave = true;
    return told ? JSON.stringify(told) : '';
  });
}

/** The way out of a page that broke: it leads out by itself, whatever is wrong with the page. */
const OUT = 'edge:out';
const lost = (...more: ReturnType<typeof button>[]): string => JSON.stringify(came({ page: { title: 'The thread is lost', sub: '', text: [LOST, 'You have what you had before.'], notes: [], buttons: [...more, button(OUT, 'Leave it')] } }));

function begin(state: GameState): void {
  failed.clear();
  card = '';
  forgetFolk();
  forgetHunt();
  forgetPlaces();
  game = Game.fromState(state, STORAGE_KEY, Date.now(), { deferCatchUp: true });
  // Every save the engine asks for (a breakthrough, a new life) is the host's to write.
  game.onSaved = () => {
    wantsSave = true;
  };
  run = state.created ? game.startCatchUp(Date.now()) : null;
  if (!run) game.settleAfterAway(Date.now());
}

/** The save version this engine writes. A row past it is the host's to refuse before it comes here. */
export const saveVersion = (): number => SAVE_VERSION;

/** Open a cultivator from its row's data (the text of `data`). Seconds away still to catch up, 0 for none. */
export function open(data: string): number {
  begin(upgradeRaw(JSON.parse(data), 'cloud'));
  return run?.simulated ?? 0;
}

/** Catch up for about this long. How far it has come, 0 to 1; at 1 the cultivator is ready to play. */
export function catchUp(budgetMs: number): number {
  if (!run) return 1;
  const g = need();
  try {
    if (!run.advance(budgetMs)) return Math.min(0.999, run.fraction());
  } catch (e) {
    // As the website does: open with what was caught up, and say so, rather than not at all.
    console.error('Catching up on time away failed', e);
    g.log('Something went wrong catching up on your time away. The rest of it was skipped; please tell the developer.', 'warning');
  }
  run = null;
  safe('settleAfterAway', undefined, () => g.settleAfterAway(Date.now()));
  wantsSave = true;
  return 1;
}

/** The loop's tick, on the wall clock, as the page's. */
export function tick(): void {
  const g = game;
  if (!g || run) return;
  // The systems of a tick are each caught by the engine itself. What still gets out must not play the same moments again at the next one.
  safe('tick', () => { g.state.lastUpdate = Date.now(); }, () => g.update(Date.now()), true);
}

/** True once after the engine has asked for a save. */
export function takeWantsSave(): boolean {
  const w = wantsSave;
  wantsSave = false;
  return w;
}

/** What the engine wrote to the console since last asked. */
export const takeSaid = (): string => said.splice(0).join('\n');

/**
 * The row's data as the account keeps it, signed. `steam`: the client's own record (where they stand,
 * the places found) as text, or empty to leave it as it is.
 */
export function row(steam: string): string {
  const s = need().state as GameState & { steam?: Raw };
  if (steam) s.steam = { ...(s.steam && typeof s.steam === 'object' ? s.steam : {}), ...(JSON.parse(steam) as Raw) };
  const closed = actionWhenClosed(need());
  return JSON.stringify(withCloudSum(closed ? { ...s, action: closed } : s));
}

/** The running state as it is, for the checks. */
export const stateJson = (): string => JSON.stringify(need().state);

// ---- What the player can do. Each is the page's own button; nothing here changes the state itself.

export function cultivate(): void {
  press('cultivate', () => {
    need().meditate();
    wantsSave = true;
  });
}

export function gather(): void {
  press('gather', () => {
    const g = need();
    if (!isUnlocked(g.state, 'skill:herbGathering')) return;
    g.startSkill(GATHER);
    wantsSave = true;
  });
}

/** Tick a breakthrough pill, or set it down. */
export const pick = (id: string): void => press('pick', () => pickPill(need(), id));

/** Try the breakthrough: what came of it (breakthrough.ts, attempt), or empty when it could not be tried. */
export const breakThrough = (): string => tried('breakThrough', () => attempt(need()));

/** The breakthrough's whole panel, asked for while it is open. Empty past the last realm. */
export function breakthroughView(): string {
  return safe('breakthroughView', '', () => {
    const told = breakthroughPanel(need());
    return told ? JSON.stringify(told) : '';
  });
}

/** Contemplate a Dao, in place of cultivating. */
export function contemplate(id: string): void {
  press('contemplate', () => {
    if (sitWith(need(), id)) wantsSave = true;
  });
}

/** Tick a catalyst for a Dao's breakthrough, or set it down. */
export const pickFor = (dao: string, item: string): void => press('pickFor', () => pickCatalyst(need(), dao, item));

/** Try a Dao's breakthrough: what came of it, or empty when it could not be tried. */
export const breakDao = (id: string): string => tried('breakDao', () => attemptDao(need(), id));

// ---- What is done at a place of the world (places.ts). A place is told by its id, its kind and what is done there.

/** The place they stand by, for the prompt. */
export const place = (id: string, kind: string, look: string): string => safe('place', '{}', () => JSON.stringify(placeView(need(), { id, kind, look })));

/** Begin there, or go on with what was laid down. `choice`: a recipe from the place's page, or empty. Why not, or empty when at work there. */
export function work(id: string, kind: string, look: string, choice: string): string {
  return safe('work', LOST, () => {
    const why = workAt(need(), { id, kind, look }, choice);
    if (!why) wantsSave = true;
    return why;
  });
}

/** Walk away: the work there waits for them. What to tell them, or empty. */
export function leave(): string {
  return safe('leave', LOST, () => {
    const told = leavePlace(need());
    if (told) wantsSave = true;
    return told;
  });
}

/** Take, eat, set up or put on one thing made. */
export function use(item: string): void {
  press('use', () => {
    useMade(need(), item);
    wantsSave = true;
  });
}

/** How hot the fire is kept. */
export function heat(mode: string): void {
  press('heat', () => {
    setHeat(need(), mode);
    wantsSave = true;
  });
}

/**
 * The page that is open, by name: "breakthrough", "dao" or "dao/<kind>" (the list), "dao:<id>" (one Dao),
 * "craft|..." (a furnace, a forge, a stove or a bank: places.ts, craftPage).
 * It says which it is, so the host never lays one out as another. Empty when there is none.
 */
export const panel = (which: string): string => safe('panel', '', () => pageOf(which));
function pageOf(which: string): string {
  const g = need();
  const told = which === 'breakthrough' ? breakthroughPanel(g) : which.startsWith('dao:') ? daoOne(g, which.slice(4) as DaoId) : /^dao(\/|$)/.test(which) ? daoList(g, which.slice(4)) : which.startsWith('craft|') ? craftPage(g, which) : null;
  return told ? JSON.stringify({ which, ...told }) : '';
}

export function dismissAway(): void {
  press('dismissAway', () => need().dismissOfflineSummary());
}

// ---- What the player reads.

function span(sec: number): string {
  if (!Number.isFinite(sec)) return '';
  if (sec < 60) return `${Math.max(1, Math.round(sec))} s`;
  if (sec < 3600) return `${Math.round(sec / 60)} min`;
  const h = Math.floor(sec / 3600);
  const m = Math.round((sec % 3600) / 60);
  if (h >= 48) return h % 24 && h < 168 ? `${Math.floor(h / 24)} days ${h % 24} h` : `${Math.round(sec / 86400)} days`;
  return m ? `${h} h ${m} min` : `${h} h`;
}

const list = (words: string[]): string => (words.length < 2 ? words.join('') : `${words.slice(0, -1).join(', ')} and ${words[words.length - 1]}`);

/** The herb work in words, from the recipe itself, so a change to it is told here the same day. */
function gatherGives(g: Game): { gives: string; why: string } {
  const def = SKILL_ACTIONS[GATHER];
  const sure = def.outputs.filter((o) => !o.chance).map((o) => ITEMS[o.itemId].name);
  const rare = def.outputs.filter((o) => o.chance).map((o) => ITEMS[o.itemId].name);
  const pill = SKILL_ACTIONS[FIRST_PILL];
  const herb = pill.inputs[0];
  const open = isUnlocked(g.state, 'skill:alchemy');
  return {
    gives: `${list(sure)} every ${effectiveInterval(g, def).toFixed(1)} s${rare.length ? ` (now and then ${list(rare)})` : ''}, and Herb Gathering experience.`,
    why: `${herb.qty} ${ITEMS[herb.itemId].name} make a ${pill.name}${open ? '' : `, once Alchemy opens (${UNLOCK_BY_KEY['skill:alchemy'].requirement})`}.`,
  };
}

/** Everything the card, the menu and the away report show, as text. While it cannot be written, the last one that could. */
export function view(): string {
  return safe('view', () => {
    if (!card) throw new Error('There is no card to show.');
    return card;
  }, () => (card = cardNow()), true);
}
function cardNow(): string {
  const g = need();
  const s = g.state;
  if (!s.created) return JSON.stringify({ created: false });
  const req = currentRequirement(s);
  const next = s.action?.type === 'meditate' ? timeToNext(g) : null;
  const ready = isAtBottleneck(s);
  const through = breakthroughShort(g);
  const herbs = isUnlocked(s, 'skill:herbGathering');
  const act = SKILL_ACTIONS[GATHER];
  const level = skillLevel(s, 'herbGathering');
  const floor = xpForLevel(level);
  const top = xpForLevel(level + 1);
  const eta = nextLevelEta(g, 'herbGathering');
  const capped = isSkillCapped(s, 'herbGathering');
  const told = gatherGives(g);
  const away = g.offlineSummary;
  const c = s.circulation;
  return JSON.stringify({
    created: true,
    name: s.player.name,
    stage: realmStageName(s.player.realm, s.player.stage),
    ended: !!s.legacy.ending,
    doing: activityLabel(s.action),
    cultivating: s.action?.type === 'meditate',
    gathering: s.action?.type === 'skill' && s.action.actionId === GATHER,
    cycles: s.stats.cycles ?? 0,
    lap: s.action?.type === 'meditate' ? c.lapProgress : 0,
    qi: {
      part: Math.max(0, Math.min(1, req > 0 ? s.player.cultivation / req : 1)),
      text: `${amount(Math.floor(s.player.cultivation))} of ${amount(req)} qi`,
      steady: c.phase === 'accumulate' ? null : Math.round(c.stability),
      next: ready
        ? through
          ? through.ready
            ? `Ready to break through to ${through.to}`
            : `Full. ${through.to} asks for more first`
          : 'At the peak of the known road'
        : next
          ? { settled: 'Your new realm settles', level: 'Next level', breakthrough: 'Ready to break through' }[next.what] + ` in about ${span(next.sec)}`
          : '',
    },
    breakthrough: through,
    dao: daoShort(g),
    hunt: huntShort(g),
    map: mapShort(g),
    place: placeShort(g),
    cultivate: {
      gives: `About ${amount(qiPerLap(g))} qi a cycle, one every ${lapSeconds(s).toFixed(1)} s, towards the next level and the breakthrough past it.`,
    },
    herbs: {
      open: herbs,
      needs: herbs ? '' : `${UNLOCK_BY_KEY['skill:herbGathering'].requirement} (${Math.min(3, s.stats.cycles ?? 0)} of 3)`,
      blocked: herbs ? (canPerform(s, act).reason ?? '') : '',
      level,
      part: capped ? 1 : Math.max(0, Math.min(1, (s.skills.herbGathering.xp - floor) / (top - floor))),
      next: capped ? 'At the most your realm allows' : eta !== null ? `Level ${level + 1} in about ${span(eta)}` : '',
      ...told,
    },
    // Spirit Grass first, then what else the basket brings, as the ring holds them.
    ring: act.outputs.map((o) => ({ id: o.itemId, name: ITEMS[o.itemId].name, have: s.bank[o.itemId] ?? 0 })).filter((x, i) => i === 0 || x.have > 0).map((x) => ({ ...x, text: amount(x.have) })),
    away: away
      ? { time: span(away.seconds), counted: away.simulatedSeconds < away.seconds ? span(away.simulatedSeconds) : '', story: away.story, got: Object.entries(away.items).filter(([, n]) => n > 0).map(([id, n]) => `${ITEMS[id]?.name ?? id} +${amount(n)}`) }
      : null,
    // Each tenth of a Dao is good news on the website's Chronicle; told across the screen it would be one every few seconds.
    log: s.log.slice(-6).map((e) => ({ id: e.id, text: steamWords(e.text), kind: e.text.endsWith('% comprehended.') ? 'info' : e.kind })),
  });
}

/**
 * The weather over a land at an hour of the Steam walk's day, by the website's own rule (world3d/sky.ts): the same
 * land, season and turns for the worse. Only the day is the walk's, which is longer than the game's. `feast` is the
 * festival on today, or nothing: the night sky of the walk shows the great moon of Mid-Autumn.
 */
export function sky(regionId: string, hour: number): string {
  return safe('sky', () => JSON.stringify({ kind: 'clear', strength: 0, label: 'Clear', day: 0, season: 'spring' }), () => {
    const s = need().state;
    const day = Math.floor(s.time.worldSec / WALK_DAY_SEC);
    const { season } = calendar(s);
    return JSON.stringify({ ...weatherAt(regionId, day, hour, season, LAND[regionId]?.seed ?? 1), day, season, feast: festivalNow(wallClock())?.def.id ?? '' });
  }, true);
}

// ---- The map (travel.ts).

/** What the map says of a land. Empty when there is no such land. */
export function region(id: string): string {
  return safe('region', '', () => {
    const told = landPage(need(), id);
    return told ? JSON.stringify(told) : '';
  });
}

/** What each place on the map offers them, who and what is there (mapWords.ts), and what may be set on the sheet besides (mapMarks.ts). */
export const mapWords = (): string => safe('mapWords', '{}', () => { const words = wordsOfMap(need()); return JSON.stringify({ ...words, guide: mapGuide(need(), words) }); });

/** Through the teleportation array. Why not, or empty when they stand there. */
export function array(id: string): string {
  return safe('array', LOST, () => {
    const why = byArray(need(), id);
    if (!why) wantsSave = true;
    return why;
  });
}

/** Out onto the road. Why not, or empty when they have set out. */
export function road(id: string): string {
  return safe('road', LOST, () => {
    const why = byRoad(need(), id);
    if (!why) wantsSave = true;
    return why;
  });
}

// ---- Hunting by hand (hunts.ts). `uid`: the client's own number for one animal; `monster`: what it is.

/** A hunting ground come near. Empty when there is no such ground. */
export function ground(id: string): string {
  return safe('ground', '', () => {
    const told = huntGround(need(), id);
    return told ? JSON.stringify(told) : '';
  });
}

/** Away from it: whatever was wounded there is whole when they come back. */
export const ungrounded = (): void => press('ungrounded', leaveGround);

/** A blow that went wrong here: it was not struck, and the client says why. */
const missed = (): string => JSON.stringify({ refused: LOST });

/** The blade meets an animal. What came of it. */
export function strike(uid: string, monster: string, burst: boolean): string {
  return safe('strike', missed, () => {
    const told = strikeFoe(need(), uid, monster, burst);
    if (told.fell) wantsSave = true;
    return JSON.stringify(told);
  });
}

/** An art from the belt, by its place there (0 to 3). What came of it. */
export function cast(slot: number, uid: string, monster: string): string {
  return safe('cast', missed, () => {
    const told = castAt(need(), slot, uid, monster);
    if (told.fell) wantsSave = true;
    return JSON.stringify(told);
  });
}

/** An animal's blow comes down on them. Empty when it could not. */
export function struck(uid: string, monster: string): string {
  return safe('struck', '', () => {
    const told = foeStrikes(need(), uid, monster);
    if (told?.fell) wantsSave = true;
    return told ? JSON.stringify(told) : '';
  });
}

/** `sec` more seconds of a terror's fight: what its habit does now. Empty when there is none. */
export function habit(uid: string, monster: string, sec: number): string {
  const told = terrorHabit(need(), uid, monster, sec);
  return told ? JSON.stringify(told) : '';
}

/** An animal has gone home whole, or all of them have (empty). */
export const calm = (uid: string): void => press('calm', () => calmFoe(uid));

// ---- Its people, landmarks and secrets (folk.ts). `kind` and `id`: what stands near.

/** Who with a name is in a land today. */
export const folk = (land: string): string => safe('folk', '', () => JSON.stringify(folkIn(need(), land)));

/** What is told beside one of them. */
export const beside = (kind: string, id: string): string => safe('beside', '', () => JSON.stringify(folkNear(need(), kind, id)));

/** What they have in hand (tasks/run.ts): which marks to light, what is carried, the seconds left. Empty when nothing. */
export function inHand(): string {
  return safe('inHand', '', () => {
    const h = handMore(need().state, taskInHand(need()));
    return h ? JSON.stringify(h) : '';
  });
}

/**
 * The new places of a land as they are now, in one call (doorSpot.ts, spotsNow): who is there at this hour of today, which hidden
 * things show, and which objects are there or gone by what the player did. Ask once on coming into the land, at each hour of the
 * walk's day, and after a page has been answered. With it goes what is drawn of the second layer (clientMore.ts): beds, animals, finished
 * orders, moving places and the room they have.
 */
export const changed = (land: string, hour: number): string => safe('changed', '', () => JSON.stringify({ ...spotsNow(need(), land, hour), ...landMore(need(), land, hour) }));

/** Right up to a landmark: the first time finds it. Empty when nothing came of it. */
export function reach(kind: string, id: string): string {
  return safe('reach', '', () => {
    const told = folkReach(need(), kind, id);
    if (told) wantsSave = true;
    return told ? JSON.stringify(told) : '';
  });
}

/** The use key beside one of them. */
export function speak(kind: string, id: string): string {
  return safe('speak', () => lost(), () => {
    const told = folkUse(need(), kind, id);
    if (kind === 'secret' || kind === 'traveller') wantsSave = true;
    return JSON.stringify(told);
  }, false, `${kind} ${id}`);
}

/** A button of the page that came of it. */
export function answer(kind: string, id: string, pressed: string): string {
  if (pressed === OUT) return JSON.stringify(came({}));
  return safe('answer', () => lost(button('home', 'Go back to the beginning')), () => {
    const told = folkPress(need(), kind, id, pressed);
    // A thought at the board that is not finished changes nothing worth a save: the same one comes out again.
    const thinks = (told as { page?: { board?: { think?: string } } }).page?.board?.think;
    if (!thinks || !pressed.includes('>think:')) wantsSave = true;
    return JSON.stringify(told);
  }, false, `${kind} ${id} ${pressed}`);
}

// ---- The player's home (abode.ts).

/** A room of the cave abode as it stands. Empty for one that is not built. */
export function home(room: string): string {
  const told = homeView(need(), room);
  return told ? JSON.stringify(told) : '';
}

const FELL = 'Something went wrong there, and nothing was changed. Please tell the developer.';

/**
 * Move, turn, set down or put away a piece (an Arranging, as text). Without `commit`: only whether it may be, asked many times a
 * second, so only the press itself keeps what was before it. An error is undone and said, as in `pressed`.
 */
export function arrange(what: string, commit: boolean): string {
  const g = need();
  const before = commit ? JSON.stringify(g.state) : '';
  try {
    const told = arrangeHome(g, JSON.parse(what) as Arranging, commit);
    if (told.done) wantsSave = true;
    return JSON.stringify(told);
  } catch (e) {
    if (before) {
      g.state = JSON.parse(before) as GameState;
      g.invalidate();
    }
    console.error(`Exception in arranging the home, which was undone: ${what}`, e);
    return JSON.stringify({ why: FELL, x: 0, z: 0, rot: 0, done: false });
  }
}

// ---- A new cultivator: the creation screen's own rolls and tests (ui/pages/CharacterCreation.tsx).

interface Birth {
  fate: { root: ReturnType<typeof rollBirthRoot>; physique: string; luck: number };
  seed: number;
  used: number;
}
let birth: Birth | null = null;

function roll(seed: number): Pick<Birth, 'fate' | 'seed'> {
  const rng = { seed };
  const fate = { root: rollBirthRoot(rng), physique: rollPhysique(rng), luck: rollInnateLuck(rng) };
  return { fate, seed: rng.seed };
}

/**
 * Begin making a cultivator. `kept`: the roll so far, as `birthKept` gave it, so closing the game does
 * not give a fresh set of tests (the website keeps it on the device the same way).
 */
export function beginBirth(kept: string): void {
  begin(createInitialState(newSeed(), Date.now()));
  birth = null;
  if (kept) {
    try {
      const b = JSON.parse(kept) as Birth;
      if (b && ROOT_GRADES[b.fate?.root?.grade] && Array.isArray(b.fate.root.elements) && RANKED_BY_ID[b.fate.physique] && Number.isFinite(b.fate.luck) && Number.isInteger(b.used) && Number.isFinite(b.seed)) birth = b;
    } catch {
      // Not a roll this build can use: rolled afresh below.
    }
  }
  birth ??= { ...roll(newSeed()), used: 0 };
}

export const birthKept = (): string => JSON.stringify(birth);

/** Heaven tests the root again, while there are tests left. */
export function testAgain(): void {
  if (birth && birth.used < ROOT_REROLLS) birth = { ...roll(birth.seed), used: birth.used + 1 };
}

export function birthView(): string {
  const b = birth!;
  const { root, physique, luck } = b.fate;
  const manuals = [...STARTER_MANUALS].sort((x, y) => manualCompatibility(root, y).mult - manualCompatibility(root, x).mult);
  const best = manualCompatibility(root, manuals[0]).mult;
  return JSON.stringify({
    nameMax: CHARACTER_NAME_MAX,
    words: wandererWords(root),
    summary: fateSummary(b.fate),
    root: `${ROOT_GRADES[root.grade].name}: ${list(root.elements.map((e) => `${ELEMENT_INFO[e.element].name} ${e.purity}`))}`,
    body: RANKED_BY_ID[physique]?.name ?? physique,
    luck: `${luckLabel(luck)} (${luck})`,
    tests: ROOT_REROLLS - b.used,
    manuals: manuals.map((id) => {
      const c = manualCompatibility(root, id);
      return { id, name: MANUALS[id].name, fit: `${c.label} ×${Math.round(c.mult * 100) / 100}`, best: c.mult === best && c.mult > 1, about: MANUALS[id].description };
    }),
    paths: MARTIAL_PATHS.map((id) => ({ id, name: PATHS[id].name, english: PATHS[id].english, about: PATHS[id].character })),
    races: raceChoices(need().state).map((r) => ({ id: r.id, name: r.name, strength: r.strength, cost: r.cost })),
  });
}

/** Begin the life. What is still missing, in words, or empty when it has begun. */
export const createCultivator = (json: string): string => safe('createCultivator', 'all of it again, for something went wrong', () => create(json));
function create(json: string): string {
  const o = JSON.parse(json) as { name?: string; gender?: string; manual?: string; path?: string; race?: string };
  const name = (o.name ?? '').trim().slice(0, CHARACTER_NAME_MAX);
  const missing: string[] = [];
  if (!name) missing.push('a name');
  if (o.gender !== 'male' && o.gender !== 'female') missing.push('who you are');
  if (!o.manual || !STARTER_MANUALS.includes(o.manual)) missing.push('a manual');
  if (!(MARTIAL_PATHS as readonly string[]).includes(o.path ?? '')) missing.push('a martial path');
  if (missing.length || !birth) return list(missing) || 'a fate';
  const race = raceChoices(need().state).find((r) => r.id === o.race)?.id ?? 'human';
  need().createCharacter({ name, gender: o.gender as 'male' | 'female', ...birth.fate, manual: o.manual!, path: o.path as MartialPathId, race });
  birth = null;
  wantsSave = true;
  return '';
}

// ---- The shared engine vectors, run where the engine really runs (scripts/crossplay: one engine, same answers).

export { replay, selfCheck } from './selfCheck';
