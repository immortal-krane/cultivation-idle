import { MONSTERS, PATHS, realmLords, REGIONS, TECHNIQUE_LIST, TECHNIQUE_SLOTS, TECHNIQUES } from '../data/combat';
import { repairImprints } from './systems/imprints';
import { isRaceId } from '../data/races';
import { BEAST_BY_ID } from '../data/beasts';
import { DUNGEON_BY_ID } from '../data/dungeons';
import { MANUALS } from '../data/manuals';
import { SKILL_ACTIONS } from '../data/skills';
import { awakenDaos, rememberLife } from './systems/memory';
import { COMPANION_BY_ID, RIVAL_COURT_RELATION } from '../data/companions';
import { TRAITS } from '../data/sectLife';
import { ROUTES } from '../data/cycles';
import { recordLife } from './systems/legacy';
import { FORMATION_SLOTS_MAX } from '../data/formations';
import { ITEMS } from '../data/items';
import { MAX_WORKERS } from '../data/puppets';
import { ALL_DAO_ORDER, DAOS, daoLevelFromInsight, insightForLevel, insightToNext } from '../data/daos';
import { REALMS } from '../data/realms';
import { HEAVENLY_COLLECTION } from '../data/treasures';
import { repairCarry } from './systems/carryRecords';
import { repairKept } from './systems/kept';
import { repairKnown } from './systems/known';
import { createInitialState, newBodyRoad, newClan, newSoulState, SAVE_VERSION, type GameState, type PastLife } from './state';
import { PERK_BY_ID, perkCost } from '../data/legacy';
import { SEASON_CLOSED_PERKS } from '../data/rankedStart';
import { RANKED_BY_ID } from '../data/physiqueRanks';
import { BLOODLINE_REALM, BODY_STAGES, BODY_TOP, PURITY_GAIN, PURITY_MAX } from '../data/bodyRoad';
import { ETERNAL_RANK, GATHERING_MANUAL, SOUL_STAGES } from '../data/soul';
import { mergeWorldAliases } from './systems/worldGrowth';
import { creditedBodyRealm } from './systems/bodyRoad';
import { wallClock } from './clock';

/** Pre-accounts save key (a single anonymous save per device). */
export const LEGACY_STORAGE_KEY = 'ascendant-dao-save';

export function storageKeyFor(userId: string, slot = 0): string {
  return `ascendant-dao:${userId}:${slot}`;
}

/**
 * Every slot this device has a local copy of, for the account roster when the cloud is out of
 * reach. The cloud is the authority; these are a cache so a character is still playable offline.
 */
export function listLocalSlots(userId: string): number[] {
  const out: number[] = [];
  try {
    const prefix = `ascendant-dao:${userId}:`;
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key?.startsWith(prefix)) continue;
      const slot = Number(key.slice(prefix.length));
      if (Number.isInteger(slot)) out.push(slot);
    }
  } catch {
    // Storage may be unavailable; an empty roster is the right answer then.
  }
  return out.sort((a, b) => a - b);
}

type Raw = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
type Migration = (raw: Raw) => Raw;

const FOUNDATION_STAGE_MAP_V1 = [0, 2, 5, 8];
const OLD_FOUNDATION_BASE = 60000;

/** migrations[n] upgrades a save from version n to n + 1. */
const migrations: Record<number, Migration> = {
  // 162 -> 163, and again 163 -> 164: the 163 cutover (cutover163, below).
  162: (raw) => cutover163(raw),
  163: (raw) => cutover163(raw),
  // 164 -> 165: the story rework. Each scene keeps who the cultivator was when it was told, so a
  // replay reads as it happened. Scenes told before this keep nothing and read as the cultivator is
  // now, as they always did; answers already given, inferred or passed by are left exactly as they are.
  164: (raw) => {
    if (raw.story) raw.story.at ??= {};
    return raw;
  },
  // 165 -> 166: the player-asks batch of 2026-12-09. Every new field is optional and reads as "none"
  // when missing: a queue job's Make target and count (an old job runs as Times), a batch made by hand
  // beside the main action, a fused body's tempering toward its next grade, the Immortal treasures
  // held, the Supreme arts Keeper of Legacies keeps. Nothing is filled in. Child of Heaven no longer
  // grants a favour once a realm, so a favour waiting from the old node is let go.
  165: (raw) => {
    const life = raw.legacy?.carry?.life;
    if (isObject(life)) delete (life as Record<string, unknown>).heaven;
    return raw;
  },
  // 166 -> 167: a child's overseer duty, and caravans that go again (`again`, missing is no). Nothing to
  // fill in; the version moves so an older page does not take a save with a duty it does not know.
  166: (raw) => raw,
  // 167 -> 168: "Keep my distance" per person (`companions.distant`) and the day a Jealous Heart last
  // ended (`companions.jealousDay`). Both optional; missing reads as none.
  167: (raw) => raw,
  // 168 -> 169: what your lessons to a disciple have spent and not yet given back (`given`). For one
  // partway to their next realm it is read from their progress, never for more lessons than they had.
  // Also three that may be missing, which reads as none: `clockDebtMs`, `handPaidTo`, `lineage.lessonGains`.
  168: (raw) => {
    const disciples = raw.lineage?.disciples;
    if (Array.isArray(disciples)) {
      for (const d of disciples as { progress?: number; taughtCount?: number; given?: number }[]) {
        d.given ??= 6 * Math.min(d.taughtCount ?? 0, Math.round((d.progress ?? 0) / 0.18));
      }
    }
    return raw;
  },
  // 169 -> 170: how much late play a season still takes (`seasonLate`; missing is the whole allowance), and
  // when a season's techniques cast by hand are ready again (`handArtAt`; missing is all of them, now).
  // Also optional: a treasure told to keep its rank (`hold`) and the one tempered daily (`treasures.daily`),
  // and the Blood Pearls a Demonic cultivator carries (`player.bloodPearls`, `player.bloodSet`).
  // And the imprints a season cultivator spent on the four perks that do nothing in a season come back.
  169: (raw) => {
    const legacy = raw.legacy;
    if (legacy?.seasonal && legacy.perks) {
      for (const id of SEASON_CLOSED_PERKS) {
        const held = Math.min(PERK_BY_ID[id].maxRank, Math.max(0, Math.floor(Number(legacy.perks[id]) || 0)));
        for (let r = 0; r < held; r++) legacy.imprints = (legacy.imprints ?? 0) + perkCost(PERK_BY_ID[id], r);
        delete legacy.perks[id];
      }
    }
    return raw;
  },
  // 170 -> 171: one store for books read, people who know them and places looked into (`known`, systems/known.ts).
  // It starts empty, from mergeDefaults. The version moves so an older page does not take a save and drop what it holds.
  170: (raw) => raw,
  // 171 -> 172: what was left somewhere to ripen, the small house and the boat (`kept`, systems/kept.ts). It starts empty,
  // from mergeDefaults, and the version moves for the same reason as above.
  171: (raw) => raw,
  // 69 -> 70: a rival left behind closes the gap at a pace, instead of at once.
  69: (raw) => {
    for (const r of Object.values((raw.rivals ?? {}) as Record<string, { chase?: number; chaseAt?: number }>)) {
      r.chase ??= 0;
      r.chaseAt ??= -1;
    }
    // And the stele's round is drawn ahead, to be bet on.
    if (raw.stele) {
      raw.stele.card ??= [];
      raw.stele.bet ??= null;
      raw.stele.openWeek ??= -1;
    }
    // Lives of their own for the people you know (El).
    if (raw.cast) {
      raw.cast.deeds ??= {};
      raw.cast.feats ??= {};
      raw.cast.nextDeed ??= {};
    }
    // Trouble from a higher realm (El).
    raw.curse ??= null;
    raw.curseMonth ??= -1;
    // A natal treasure that grows with you (El).
    raw.natal ??= { itemId: null, realm: 0 };
    // The Gathering of Young Talents, for your own disciples.
    if (raw.lineage) raw.lineage.gatheringDay ??= -1;
    // Your own sect's tournament (Dekar Light).
    if (raw.ownSect) {
      raw.ownSect.tournamentDay ??= -1;
      raw.ownSect.tournaments ??= 0;
    }
    return raw;
  },
  70: (raw) => {
    // Festivals of the calendar (roadmap stage 10).
    raw.festivals ??= { seen: [], kept: [], rite: {}, riddles: { day: -1, done: 0, seen: [] }, keepsakes: [] };
    return raw;
  },
  71: (raw) => {
    // Clans, families and companies (roadmap stage 11).
    raw.clan ??= newClan();
    return raw;
  },
  72: (raw) => {
    // Races (roadmap stage 12): everyone already walking the path was born human.
    if (raw.player) raw.player.race ??= 'human';
    return raw;
  },
  73: (raw) => {
    // The Heavenly Ranking (roadmap stage 9): nobody is on it until they choose to be.
    raw.online ??= { ranked: false, duels: {} };
    return raw;
  },
  74: (raw) => {
    // Gifts from friends (roadmap stage 9, second release).
    if (raw.online) raw.online.gifts ??= { day: '', opened: 0 };
    return raw;
  },
  75: (raw) => {
    // Your universe (roadmap stage 13), kept in the legacy so it outlives every life.
    if (raw.legacy) raw.legacy.universe ??= { epoch: 0, shapes: [], begun: false, hours: 0 };
    return raw;
  },
  76: (raw) => {
    // The realms past Dao Ancestor, and what the first three of them have of their own.
    raw.beyond ??= { throne: [], throneDay: '', supreme: null, supremeLevel: 0 };
    return raw;
  },
  77: (raw) => {
    // Heavenly Transcendent to Eternal Sovereign: defying heaven, rewriting fate, stepping outside time.
    if (raw.beyond) {
      raw.beyond.defy ??= false;
      raw.beyond.fateRewritten ??= null;
      raw.beyond.timeDay ??= '';
    }
    return raw;
  },
  78: (raw) => {
    // Primordial Monarch to Chaos Sovereign: primordial qi and its tempering, and a realm of your own.
    if (raw.beyond) {
      raw.beyond.condenseSec ??= 0;
      raw.beyond.forged ??= {};
      raw.beyond.ownRealm ??= null;
    }
    return raw;
  },
  79: (raw) => {
    // Chaos Emperor to Origin Lord: your universe's tribute, the Chaos Tribulation, the Origin Well.
    if (raw.beyond) {
      raw.beyond.tributeDay ??= '';
      raw.beyond.stormDay ??= '';
      raw.beyond.chaosTempered ??= 0;
      raw.beyond.wellSec ??= 0;
    }
    return raw;
  },
  80: (raw) => {
    // Origin Sovereign to Genesis Supreme: rewritten principles, a second universe, remaking an epoch.
    if (raw.beyond) {
      raw.beyond.principles ??= [];
      raw.beyond.principleDay ??= '';
      raw.beyond.remakeDay ??= '';
    }
    if (raw.legacy) raw.legacy.universe2 ??= { epoch: 0, shapes: [], begun: false, hours: 0 };
    return raw;
  },
  81: (raw) => {
    // Boundless Transcendent to the Nameless One: crossing universes, and a name in the Dao.
    if (raw.beyond) raw.beyond.acrossDay ??= '';
    if (raw.legacy) raw.legacy.nameInDao ??= null;
    return raw;
  },
  82: (raw) => {
    // The immortal realms' own things: Void Rifts, an avatar, Dao lectures (and their renown).
    raw.immortal ??= { riftDay: '', riftsDone: [], avatar: { actionId: null, progressSec: 0 }, lectureDay: '' };
    if (raw.ownSect) raw.ownSect.lectures ??= 0;
    return raw;
  },
  83: (raw) => {
    // A cave heaven, karmic threads, Laws and the golden body.
    if (raw.immortal) {
      raw.immortal.caveHeaven ??= 0;
      raw.immortal.caveDay ??= '';
      raw.immortal.threadDay ??= '';
      raw.immortal.laws ??= [];
      raw.immortal.goldenDay ??= '';
    }
    return raw;
  },
  84: (raw) => {
    // A territory, a retinue, edicts and an art of your own.
    if (raw.immortal) {
      raw.immortal.territory ??= { regionId: null, tributeDay: '', answeredDay: '', plunderedUntil: '' };
      raw.immortal.retinue ??= [];
      raw.immortal.edictDay ??= '';
      raw.immortal.art ??= null;
      raw.immortal.artAt ??= -1;
    }
    return raw;
  },
  85: (raw) => {
    // Muscle Memory and Dao Memory speed a new life back to where the old ones reached. Lives
    // already lived left no record of how far, so the memory starts with the next life to end.
    if (raw.legacy) raw.legacy.remembered ??= { skills: {}, daos: {} };
    return raw;
  },
  86: (raw) => {
    // Talismans, arrays, dishes and puppets come in grades, each craft with a tool of its own.
    if (raw.crafting) {
      raw.crafting.brush ??= null;
      raw.crafting.compass ??= null;
      raw.crafting.wok ??= null;
      raw.crafting.knife ??= null;
    }
    return raw;
  },
  147: (raw) => {
    if (raw.abode) raw.abode.ageing ??= [];
    raw.unions ??= {};
    // Fishing (roadmap stage 58, Release 4): a new profession at level 1, an empty fish book and pond.
    if (raw.skills) raw.skills.fishing ??= { xp: 0, comprehension: {} };
    raw.fishing ??= { book: {}, pond: null };
    if (raw.legacy) {
      raw.legacy.inventions ??= [];
      raw.legacy.hiddenFound ??= [];
    }
    // Crafts that connect (roadmap stage 58, Release 1): nobody holds a divining board, a spirit hoe or
    // a stylus yet, their glyph sockets are empty, and no masterpiece has been made.
    if (raw.crafting) {
      raw.crafting.board ??= null;
      raw.crafting.hoe ??= null;
      raw.crafting.stylus ??= null;
      raw.crafting.pillStorm ??= null;
      raw.crafting.masterpieces ??= [];
      raw.crafting.refined ??= {};
      raw.crafting.inventedAt ??= null;
      raw.crafting.study ??= null;
    }
    if (raw.enchantments) {
      raw.enchantments.board ??= [];
      raw.enchantments.hoe ??= [];
      raw.enchantments.stylus ??= [];
    }
    return raw;
  },
  149: (raw) => {
    // People with a nature (roadmap stage 60, Release 1): no nature of your own chosen yet (the
    // Character page offers it), no heart won, no favour owed and nobody held back.
    raw.natures ??= { own: null, against: {}, shown: {}, heart: {}, wholly: [], owed: {}, notes: {}, seen: {}, armed: null, held: [] };
    return raw;
  },
  150: (raw) => {
    // Your circle has a life (roadmap stage 60, Release 2): no visits, kin, news or idle hours yet.
    raw.circle ??= { day: -1, road: null, loan: null, sworn: [], news: {}, wed: [], children: {}, comfort: null, pastime: {} };
    return raw;
  },
  151: (raw) => {
    // Your name in the world (roadmap stage 60, Release 3): everyone starts unknown, with no rumour,
    // nemesis, mask or hero's request.
    raw.renown ??= { day: -1, lands: {}, rumour: null, nemesis: null, mask: null, hero: null, bought: [] };
    return raw;
  },
  152: (raw) => {
    // Fights that read the moment (roadmap stage 61, Release 1): no reaction or combo found yet.
    raw.fights ??= { reactions: [], combos: [] };
    return raw;
  },
  153: (raw) => {
    // Before and after the fight (roadmap stage 61, Release 2): nobody holds back until they choose to.
    raw.holdBack ??= false;
    return raw;
  },
  154: (raw) => {
    // Foes that learn and a second path (roadmap stage 61, Release 3): no art remembered, no second path.
    const f = (raw.fights ??= { reactions: [], combos: [] }) as Record<string, unknown>;
    f.bossCasts ??= {};
    f.favourite ??= null;
    if (raw.player) {
      raw.player.secondPath ??= null;
      raw.player.secondBelt ??= [null, null, null];
    }
    return raw;
  },
  155: (raw) => {
    // Player reports 2026-12-03: Fishing gets a rod. Nobody holds one yet, and its glyph sockets are empty.
    if (raw.crafting) raw.crafting.rod ??= null;
    if (raw.enchantments) raw.enchantments.rod ??= [];
    // No craft kept in hand yet (El).
    if (raw.legacy) raw.legacy.handsKept ??= [];
    // No raid answerer chosen, no worker layout saved, no encounter overdue yet.
    if (raw.abode) raw.abode.answer ??= null;
    if (raw.puppets) raw.puppets.layouts ??= [];
    if (raw.opportunities) raw.opportunities.drought ??= {};
    return raw;
  },
  156: (raw) => {
    // The December 2026 audit: the share of a life burned is kept, and makes the next burn dearer.
    // Nobody has burned any of it yet; years burned before stay as they were, in lifespanBonus.
    if (raw.player) raw.player.lifeBurned ??= 0;
    if (raw.companions) raw.companions.together ??= {};
    if (raw.legacy) {
      raw.legacy.keptBeast ??= null;
      raw.legacy.waitingBeast ??= null;
    }
    return raw;
  },
  160: (raw) => {
    // Roadmap stage 63, batch 3: nothing held, rehearsed, inscribed or chosen yet.
    raw.raceLife = { dragonForBosses: false, rehearsed: null, rehearsedReady: false, inscribed: null, vessel: null, vesselStep: 0, ...raw.raceLife };
    return raw;
  },
  159: (raw) => {
    // Roadmap stage 63, batch 2: four more found races. Nobody is one yet: nothing rooted, held, formed or sent.
    raw.raceLife = { rootedPlot: null, rootedWhole: false, stoneOre: null, pearls: 0, pearlAt: 0, pearlsForStorms: false, swarm: { tend: null, scout: null, fight: false }, ...raw.raceLife };
    return raw;
  },
  158: (raw) => {
    // Roadmap stage 63: the found races. Nobody is one yet, so nothing is built, burnt or bonded.
    raw.raceLife ??= { sense: 0, senseDay: '', senseToday: 0, embersBurntAt: null, packmate: null, bond: 0 };
    return raw;
  },
  157: (raw) => {
    // Player reports 2026-12-04: nobody has courted the heavens yet.
    if (raw.player) raw.player.courting ??= 0;
    // The karmic path (docs/KARMIC-PATH-PLAN.md): rings unforged, no blood refined.
    if (raw.legacy) raw.legacy.karmaRings ??= { merit: 0, sin: 0 };
    if (raw.player) {
      raw.player.bloodRefining ??= 'off';
      raw.player.bloodAt ??= 0;
      raw.player.bloodOwed ??= 0;
      raw.player.heavenAway ??= false;
    }
    // JOLicorice: a mask has its own relations (systems/maskFace.ts). A mask already worn was a stranger to
    // nobody until now: your own face is set aside in it, and the mask starts from nothing. One put away,
    // or seen through, keeps your face as it is.
    const mask = raw.renown?.mask;
    if (mask && mask.relations === undefined) {
      if (mask.on && !mask.exposed && raw.companions && raw.rivals) {
        const partner = raw.companions.partner;
        mask.relations = {
          affinity: { ...raw.companions.affinity },
          rivals: Object.fromEntries(Object.entries(raw.rivals as Record<string, { relation: number }>).map(([id, r]) => [id, r.relation])),
        };
        raw.companions.affinity = partner ? { [partner]: raw.companions.affinity[partner] ?? 0 } : {};
        for (const [id, r] of Object.entries(raw.rivals as Record<string, { relation: number }>)) if (id !== partner) r.relation = 0;
      } else mask.relations = mask.exposed ? null : { affinity: {}, rivals: {} };
    }
    // Blackshard: no puppet posted at the town gates yet.
    if (raw.invasion) raw.invasion.guard ??= null;
    // Zacksterkills: a founded bloodline can blend others in; none has yet.
    if (raw.legacy?.bodyRoad?.founded) raw.legacy.bodyRoad.founded.blended ??= [];
    // Beasts sent hunting: none are out yet, and none have brought anything home.
    for (const b of raw.beasts?.owned ?? []) {
      b.hunt ??= null;
      b.brought ??= [];
    }
    return raw;
  },
  148: (raw) => {
    // Breakthroughs you play (roadmap stage 59, Release 1): no deed asked yet, and the realm you stand
    // in was reached before breakthroughs had a grade, so it has none (never a worse one).
    if (raw.player) {
      raw.player.peakDeed ??= null;
      raw.player.realmGrade ??= null;
      // Release 2: no scene played, nothing pushed past the goal.
      raw.player.scene ??= null;
      raw.player.push ??= null;
      raw.player.realmPush ??= 0;
      // Release 3: nothing gathered past a peak, no insight held, no ceiling raised.
      raw.player.perfection ??= null;
      raw.player.realmPerfect ??= null;
      raw.player.enlightenment ??= { held: null, clock: 0, next: 0, count: 0 };
      raw.player.capBonus ??= {};
      // Release 4: no core being steadied, no projection, no duty, no preparation, no friend at the threshold.
      raw.player.coreSteady ??= null;
      raw.player.projection ??= null;
      raw.player.duty ??= null;
      raw.player.masterPrepared ??= null;
      raw.player.masterPrepareUsed ??= false;
      raw.player.guard ??= null;
      raw.player.guardOwed ??= null;
      raw.player.guardDay ??= -1;
    }
    return raw;
  },
  146: (raw) => {
    // The long arcs (roadmap stage 57, Release 4): no town of your own, no throne and an inner world not yet raised.
    raw.arcs ??= { town: null, throne: null, pretender: null, nextPretenderDay: -1, inner: { wood: 0, fire: 0, earth: 0, metal: 0, water: 0 } };
    return raw;
  },
  145: (raw) => {
    // Things to find (roadmap stage 57, Release 3): nothing cut, waited on or bought yet, no grave and
    // nothing sealed, and no sect that remembers you, since no life ended under this rule.
    raw.finds ??= { cut: [], waiting: null, masters: [], refused: {}, ghostBought: [], arenaWeek: -1 };
    if (raw.legacy) raw.legacy.inheritance ??= { graves: [], sealed: null, recipes: [], sectLine: null };
    return raw;
  },
  144: (raw) => {
    // A world that moves (roadmap stage 57, Release 2): no terror tracked, no rumour heard, no request
    // taken, and the next invasion not yet seen gathering.
    raw.wilds ??= { terrors: {}, rumours: [], nextRumour: 1, heard: {}, requests: [], boardDone: [] };
    if (raw.invasion) raw.invasion.coming ??= null;
    return raw;
  },
  143: (raw) => {
    // The leash (roadmap stage 56, Release 3): nobody holds one yet, and its glyph sockets are empty.
    if (raw.crafting) raw.crafting.leash ??= null;
    if (raw.enchantments) raw.enchantments.leash ??= [];
    return raw;
  },
  142: (raw) => {
    // Evolution and how a beast feels (roadmap stage 56, Release 2): every beast owned is in its first
    // form, Content, and counts as fed now, so none sours for a week it was never told about.
    const now = raw.time?.worldSec ?? 0;
    for (const b of raw.beasts?.owned ?? []) {
      b.form ??= 0;
      if (typeof b.feeling !== 'number') b.feeling = 50;
      if (typeof b.fedAt !== 'number') b.fedAt = now;
    }
    return raw;
  },
  141: (raw) => {
    // Blood and breeding (roadmap stage 56): every beast already owned is given a purity of 35, no gift
    // and no pair; eggs already warming hatch as wild ones do.
    if (raw.beasts) {
      for (const b of raw.beasts.owned ?? []) if (typeof b.purity !== 'number') b.purity = 35;
      raw.beasts.pair ??= null;
    }
    return raw;
  },
  140: (raw) => {
    // What your own sect earns can be sent straight to your ring (docs/PHASE3-PLAN-2026-11-29.md). Off
    // in every save that has a sect already: it waits for Collect as it always has until asked.
    if (raw.ownSect) raw.ownSect.autoCollect ??= false;
    return raw;
  },
  139: (raw) => {
    // Refining an acupoint keeps what was put into it when you stop or turn to another (Blackshard,
    // 2026-11-27). Nothing was kept before, so nothing is waiting anywhere yet. "Least refined first"
    // starts off: refining goes on as it did.
    if (raw.gates) {
      raw.gates.refineKept ??= {};
      raw.gates.refineLowest ??= false;
    }
    return raw;
  },
  138: (raw) => {
    // Keep up (Durendal's setting): up to eight now, and a pill may stop at a resistance you choose. The
    // items already kept up stay kept up; none has a cutoff yet, so each behaves exactly as before.
    raw.autoBuffs = Array.isArray(raw.autoBuffs) ? raw.autoBuffs.filter((x: unknown) => typeof x === 'string') : [];
    raw.autoBuffPause ??= {};
    return raw;
  },
  137: (raw) => {
    // The Hourglass of Borrowed Years (none turned yet), a profile status (none chosen), the last
    // breakthrough's before and after (none kept), and the realm a merchant's visit was laid out at
    // (an old visit has none: it uses your realm now, as before, and records it on the next step).
    if (raw.treasures) raw.treasures.hourglassLevel ??= 0;
    if (raw.player) {
      raw.player.profileStatus ??= null;
      raw.player.lastRealmChange ??= null;
    }
    return raw;
  },
  136: (raw) => {
    // Bloodline purity for a bloodline awakened before purity existed (jkr621, 2026-11-23): release 2
    // started every such save at 30, whatever it had done since. Read again from how far the body
    // has come past Blood Refining: the awakening's 20, 4 for each trial won since, and 2 for every
    // stage tempered since, as if bathed (the save never said which were). Never lowered.
    const r = raw.bodyRoad;
    if (r?.awakened && typeof r.realm === 'number') {
      const realms = Math.max(0, r.realm - BLOODLINE_REALM);
      const earned = PURITY_GAIN.awaken + realms * (PURITY_GAIN.trial + BODY_STAGES * PURITY_GAIN.bathStage) + (r.stage ?? 0) * PURITY_GAIN.bathStage;
      r.purity = Math.max(r.purity ?? 0, Math.min(PURITY_MAX, earned));
    }
    return raw;
  },
  135: (raw) => {
    // Bodies and Daos with depth, release 4 (roadmap stage 54): riddles of the Dao, debates, and tearing
    // a path down once a life. None answered, none debated, none torn down yet.
    raw.daoRiddle ??= null;
    raw.daoRiddleDate ??= null;
    raw.debated ??= {};
    if (raw.player) raw.player.toreDown ??= false;
    return raw;
  },
  134: (raw) => {
    // Bodies and Daos with depth, release 3 (roadmap stage 54): the five ideas of every Dao. None are
    // understood yet: each Dao's level already says how many can be, and the choice is the player's.
    if (raw.legacy) raw.legacy.daoIdeas ??= {};
    return raw;
  },
  133: (raw) => {
    // Bodies and Daos with depth, release 2 (roadmap stage 54): secret bodies earned (the deeds are
    // read again on load, from counts every life kept), and bloodline purity. A bloodline already
    // awakened starts at 30, where its first purity gift wakes; one only chosen, at 10.
    if (raw.legacy) {
      raw.legacy.secretBodies ??= [];
      if (raw.legacy.bodyRoad) {
        raw.legacy.bodyRoad.purity ??= {};
        raw.legacy.bodyRoad.founded ??= null;
      }
    }
    if (raw.bodyRoad) raw.bodyRoad.purity ??= raw.bodyRoad.awakened ? 30 : raw.bodyRoad.bloodline ? 10 : 0;
    return raw;
  },
  132: (raw) => {
    // Bodies and Daos with depth, release 1 (roadmap stage 54): a body asleep in the blood. Lives
    // already begun were born without one.
    if (raw.player) raw.player.sleepingBody ??= null;
    return raw;
  },
  131: (raw) => {
    // Small things that save time, release 4 (roadmap stage 52): openings to be reminded of, and
    // standing answers. None yet.
    raw.remindMe ??= [];
    raw.standing ??= {};
    return raw;
  },
  130: (raw) => {
    // Small things that save time, release 3 (roadmap stage 52): the breakthrough pills you ticked and
    // each profession's last recipe, kept. None yet.
    raw.breakthroughPicks ??= [];
    raw.lastRecipe ??= {};
    return raw;
  },
  129: (raw) => {
    // Small things that save time, release 2 (roadmap stage 52): queue routines, Again, the gear to
    // put back after an activity, and low-stock suggestions. None yet.
    raw.routines ??= [];
    raw.lastJobs ??= { craft: null, fight: null, last: null };
    raw.gearBefore ??= null;
    raw.restock ??= [];
    return raw;
  },
  128: (raw) => {
    // Heaven's Will (roadmap stage 52): the tides are read from the calendar at the next tick.
    raw.heaven ??= { tides: [], seen: [], read: [], overcome: [] };
    raw.heaven.overcome ??= [];
    // Heaven's Jealousy and its fetters (Release 3): nothing yet.
    raw.heaven.jealousy ??= 0;
    raw.heaven.quietSec ??= 0;
    raw.heaven.huntDueSec ??= -1;
    raw.heaven.hunt ??= null;
    raw.heaven.fetters ??= {};
    return raw;
  },
  127: (raw) => {
    // (Keyed by the version it upgrades from: this runs for 127 -> 128, and catches 126 saves too.)
    // A default activity for when nothing is scheduled (a player, 2026-11-21): meditation, as the
    // queue always returned to.
    raw.idleActivity ??= 'meditate';
    // Karma remembers its last changes and why (Mui): nothing is known of those before.
    if (raw.player) raw.player.karmaLog ??= [];
    // Pills and talismans kept up while meditating (Durendal): none marked yet.
    raw.autoBuffs ??= [];
    return raw;
  },
  125: (raw) => {
    // Pinned worlds move from the device's settings into the save, so they follow a cloud sync
    // (Aaru). The device's old pins are carried in the first time The Three Thousand opens.
    if (raw.legacy) raw.legacy.pinnedWorlds ??= [];
    // A disciple remembers their last errand, and may go out on it again by themselves (Fordal).
    for (const d of raw.ownSect?.disciples ?? []) d.errand ??= null;
    // A failed gate breach steadies the next, as a failed breakthrough does (hentaiko). Nothing is
    // known of tries before this, so every gate starts at none.
    if (raw.gates) raw.gates.failed ??= {};
    return raw;
  },
  124: (raw) => {
    // The Soul Road (roadmap stage 50): three realms before Awakened Soul, so every woken soul moves up
    // three and keeps its realm's name, stage, force and manual. The bonuses, Sense and Imprints are
    // counted by name, so nothing jumps. The fixed hour of being shaken goes, with full Clarity. A soul
    // already awake has passed the front realms: it is given Still Pond Meditation, and chooses its
    // anchor memory the next time the page opens. A full Eternal Peak has earned Eternal Memory.
    const old = raw.soul ?? {};
    const soul = { ...newSoulState(), rank: old.rank ?? 0, stage: old.stage ?? 0, force: old.force ?? 0, method: old.method ?? null };
    if (soul.rank > 0) {
      soul.rank += 3;
      const learned: string[] = raw.player?.learnedTechniques ?? [];
      if (raw.player && !learned.includes(GATHERING_MANUAL)) raw.player.learnedTechniques = [...learned, GATHERING_MANUAL];
    }
    raw.soul = soul;
    // The Eternal Peak was full at 153,600 before the Soul Road (its stage now asks more).
    if (raw.legacy && soul.rank === ETERNAL_RANK && soul.stage === SOUL_STAGES.length - 1 && soul.force >= 153_600) {
      raw.legacy.soulMemory ??= { earned: true, toRank: null, choice: null };
    }
    return raw;
  },
  123: (raw) => {
    // The Body Road (roadmap stage 49): a body already climbing the ranks starts on the road, one body
    // realm for every two ranks, up to Bone Forging, and never past what its qi realm opens. A realm
    // credited this way gives what reaching it gives (the softened blow, the stances, Body Might).
    const rank = RANKED_BY_ID[raw.player?.physique]?.rank ?? 1;
    const road = { ...newBodyRoad(), ...(raw.bodyRoad ?? {}) };
    road.realm = Math.max(road.realm ?? 0, creditedBodyRealm(rank, raw.player?.realm ?? 0));
    raw.bodyRoad = road;
    return raw;
  },
  122: (raw) => {
    // A life worth remembering (roadmap stage 46, release 1): this life's marks start from here, with
    // the master you already have as the first, and no weapon has done anything yet.
    raw.lifeMarks ??= { firstMaster: raw.lineage?.formerMasters?.[0] ?? raw.lineage?.masterId ?? null, greatestFoe: null, narrowest: null };
    raw.weaponDeeds ??= {};
    // Release 3: no lord has been answered without a fight yet.
    raw.lordNods ??= [];
    raw.roads ??= { recipes: [], revealed: [], found: [], glints: [], riceDay: {}, wanderers: [] };
    // Release 2: nothing a past life left in the world yet. Lives already lived kept no record of
    // their weapons, disciples or arts, so the echoes begin with the next life to end.
    if (raw.legacy) {
      raw.legacy.echoes ??= [];
      raw.legacy.echoUid ??= 1;
    }
    return raw;
  },
  121: (raw) => {
    // Scenes you play (roadmap stage 45, release 3): none played yet.
    if (raw.story) raw.story.played ??= {};
    return raw;
  },
  120: (raw) => {
    // Travelling companions from the story (roadmap stage 45, release 2): nobody with you yet. The
    // first tick says who joins, from the story already told.
    if (raw.story) {
      raw.story.company ??= [];
      raw.story.parted ??= [];
      raw.story.talks ??= 0;
      raw.story.talkDay ??= 0;
    }
    return raw;
  },
  119: (raw) => {
    // The story in the world (roadmap stage 45, release 1): no scene known to have been passed by.
    if (raw.story) raw.story.passed ??= [];
    return raw;
  },
  118: (raw) => {
    // Rewards that can never go missing (roadmap stage 44, release 1): no server receipts paid yet.
    if (raw.online) raw.online.receipts ??= [];
    return raw;
  },
  117: (raw) => {
    // Sanctuaries, stewards and expeditions (roadmap stage 42, release 4): none chosen, none out.
    if (raw.legacy) {
      raw.legacy.sanctuaries ??= [];
      raw.legacy.expeditions ??= [];
    }
    return raw;
  },
  116: (raw) => {
    // The worlds up close (roadmap stage 42, release 3): none grown yet.
    if (raw.legacy) raw.legacy.worlds ??= {};
    return raw;
  },
  115: (raw) => {
    // The Whip and the Fan, Daos of the game's own (roadmap stage 42, release 2): both not yet begun.
    raw.daos ??= {};
    for (const id of ['whip', 'fan']) raw.daos[id] ??= { level: 0, percent: 0, epiphany: false, confusionSec: 0 };
    return raw;
  },
  114: (raw) => {
    // The calligrapher, a new path (roadmap stage 41): its experience and its belt, both empty.
    if (raw.paths) raw.paths.shu ??= { xp: 0 };
    if (raw.player?.loadouts) raw.player.loadouts.shu ??= [null, null, null, null];
    return raw;
  },
  113: (raw) => {
    // The painter, a new path (roadmap stage 41): its experience and its belt, both empty.
    if (raw.paths) raw.paths.hua ??= { xp: 0 };
    if (raw.player?.loadouts) raw.player.loadouts.hua ??= [null, null, null, null];
    return raw;
  },
  112: (raw) => {
    // The puppeteer, a new path (roadmap stage 41): its experience, its belt, and its further combat
    // puppet slots, all empty.
    if (raw.paths) raw.paths.kuilei ??= { xp: 0 };
    if (raw.player?.loadouts) raw.player.loadouts.kuilei ??= [null, null, null, null];
    if (raw.puppets) raw.puppets.extraCombat ??= [null, null, null];
    return raw;
  },
  111: (raw) => {
    // The bow, a new path (roadmap stage 41): its experience and its belt, empty, for every save.
    if (raw.paths) raw.paths.gong ??= { xp: 0 };
    if (raw.player?.loadouts) raw.player.loadouts.gong ??= [null, null, null, null];
    return raw;
  },
  110: (raw) => {
    // A dungeon run can be left part-way and resumed, or set to a number of runs (both optional);
    // a Treatise can be kept open by itself, off until you turn it on (roadmap stage 40).
    if (raw.puppets) raw.puppets.readTreatise ??= false;
    // Favourites kept at the top of their lists (roadmap stage 40), none yet.
    raw.favourites ??= [];
    return raw;
  },
  109: (raw) => {
    // Lifetime records kept apart from the last 50 lives (roadmap stage 36), from the lives on record.
    if (raw.legacy && !raw.legacy.lifetime) {
      let record = { turned: 0, furthest: 0, bestClimb: 0 };
      for (const l of (raw.legacy.pastLives ?? []) as PastLife[]) record = recordLife(record, l.realm, l.stage ?? 0);
      raw.legacy.lifetime = record;
    }
    // The Vow of Few Years now costs its years. A life already sworn to it keeps the lifespan it had.
    if (raw.created && raw.legacy?.vow === 'fewYears' && raw.player) raw.player.lifespanCutWaived = true;
    return raw;
  },
  108: (raw) => {
    // The Dao trials passed, kept through every life (roadmap stage 35).
    if (raw.legacy) raw.legacy.daoTrials ??= [];
    return raw;
  },
  107: (raw) => {
    // What a companion has gained from breakthroughs you saw them through.
    if (raw.companions) raw.companions.lift ??= {};
    return raw;
  },
  106: (raw) => {
    // Rules for when each art is cast, and the report of the last fight lost.
    if (raw.player) raw.player.artRules ??= {};
    raw.lastDefeat ??= null;
    return raw;
  },
  105: (raw) => {
    // Queue jobs may carry conditions (until held, a reserve kept) and the reason they are waiting:
    // all optional, so nothing to move.
    return raw;
  },
  104: (raw) => {
    // One queue for every activity (El [FATE]): the work queue and the combat queue become one list.
    // Whichever was running goes first, so it carries on where it was.
    const crafts = ((raw.craftQueue ?? []) as { actionId: string; qty: number; made: number }[]).map((j) => ({ kind: 'craft', actionId: j.actionId, qty: j.qty, made: j.made ?? 0 }));
    const fights = ((raw.combatQueue ?? []) as { regionId: string; monsterId: string; qty: number; done: number }[]).map((j) => ({ kind: 'fight', regionId: j.regionId, monsterId: j.monsterId, qty: j.qty, done: j.done ?? 0 }));
    const fighting = raw.action?.type === 'combat' && raw.action?.queued;
    raw.activityQueue = fighting ? [...fights, ...crafts] : [...crafts, ...fights];
    delete raw.craftQueue;
    delete raw.combatQueue;
    return raw;
  },
  103: (raw) => {
    // The perks of a player-run sect hall.
    raw.hallLevel ??= 0;
    return raw;
  },
  102: (raw) => {
    // The Echo and the Vow chosen at birth, from the third and fifth lives.
    if (raw.legacy) {
      raw.legacy.echo ??= null;
      raw.legacy.vow ??= null;
    }
    // Realm trials, and the natal treasures they open.
    raw.trials ??= { done: [] };
    raw.natalExtra ??= [{ itemId: null, realm: 0 }, { itemId: null, realm: 0 }];
    return raw;
  },
  101: (raw) => {
    // Gathering tools in the tool rack, and sockets on them.
    if (raw.crafting) {
      raw.crafting.axe ??= null;
      raw.crafting.pickaxe ??= null;
      raw.crafting.sickle ??= null;
    }
    if (raw.enchantments) for (const k of ['axe', 'pickaxe', 'sickle']) raw.enchantments[k] ??= [];
    return raw;
  },
  100: (raw) => {
    // Enchanting: the thirteenth profession, and the sockets on each gear slot.
    raw.enchantments ??= { weapon: [], robe: [], treasure: [] };
    if (raw.skills) raw.skills.enchanting ??= { xp: 0, comprehension: {} };
    return raw;
  },
  99: (raw) => {
    // Formation presets and the combat queue.
    if (raw.formations) raw.formations.presets ??= [];
    raw.combatQueue ??= [];
    return raw;
  },
  98: (raw) => {
    // The Unity effects.
    if (raw.daoPowers) {
      raw.daoPowers.stepUsed ??= raw.daoPowers.stepDay ? 1 : 0;
      raw.daoPowers.starDay ??= '';
      raw.daoPowers.magmaDay ??= '';
      raw.daoPowers.readDay ??= '';
    }
    return raw;
  },
  97: (raw) => {
    // The utility abilities.
    if (raw.daoPowers) {
      raw.daoPowers.side ??= null;
      raw.daoPowers.sideSec ??= 0;
      raw.daoPowers.clock ??= '';
      raw.daoPowers.stepDay ??= '';
      raw.daoPowers.fateDay ??= '';
      raw.daoPowers.fateUsed ??= 0;
    }
    return raw;
  },
  96: (raw) => {
    // Dao comprehension is kept from life to life now, and past lives' count: what they reached wakes
    // as far as this realm can hold.
    if (!raw.legacy || !raw.daos) return raw;
    raw.legacy.daoBuild ??= { combat: [], utility: [] };
    raw.daoPowers ??= { cooldowns: {}, stormBolts: 0, painted: null, paintDay: -1, paintSec: 0, side: null, sideSec: 0, clock: '', stepDay: '', stepUsed: 0, starDay: '', magmaDay: '', readDay: '', fateDay: '', fateUsed: 0 };
    raw.legacy.remembered = rememberLife(raw as GameState);
    awakenDaos(raw as GameState);
    return raw;
  },
  95: (raw) => {
    // Towns rented for business, and the readings of the stars.
    if (raw.clan) raw.clan.leases ??= [];
    if (raw.divination) raw.divination.readings ??= {};
    // Outer disciples, the lower realms, and bouts against other players' sects.
    if (raw.ownSect) {
      raw.ownSect.outer ??= [0, 0, 0];
      raw.ownSect.conquered ??= 0;
      raw.ownSect.campaignDay ??= -1;
      raw.ownSect.bouts ??= null;
    }
    // The Path Beyond the Dao.
    if (raw.beyond) {
      raw.beyond.voidDay ??= '';
      raw.beyond.voidWalk ??= null;
      raw.beyond.voidBest ??= 0;
      raw.beyond.pact ??= null;
      raw.beyond.pactDay ??= '';
      raw.beyond.unbound ??= null;
      raw.beyond.unboundDay ??= '';
      raw.beyond.being ??= null;
      raw.beyond.lastFailure ??= null;
      raw.beyond.unwritten ??= false;
      raw.beyond.ladder ??= { rung: 0, shutDay: '' };
    }
    return raw;
  },
  94: (raw) => {
    // What a submitted sect sends, and the root your gate asks for.
    if (raw.ownSect) {
      raw.ownSect.eliteMonth ??= {};
      raw.ownSect.gateRoot ??= null;
    }
    return raw;
  },
  93: (raw) => {
    // The early Dao levels may break through by themselves, off until chosen.
    raw.daoAuto ??= 0;
    // A trial of rank against an elder, once a day.
    if (raw.sect) raw.sect.trialDay ??= -1;
    // The clan a life founded, which the next is born into.
    if (raw.legacy) raw.legacy.clanLine ??= null;
    // Old sects that have submitted to yours.
    if (raw.ownSect) raw.ownSect.submitted ??= [];
    return raw;
  },
  92: (raw) => {
    // Insight a full Dao learns is banked for its next level.
    for (const d of Object.values(raw.daos ?? {}) as { banked?: number }[]) d.banked ??= 0;
    return raw;
  },
  91: (raw) => {
    // Six worker slots for puppets where there were three: the new ones empty.
    const workers = raw.puppets?.workers;
    if (Array.isArray(workers)) while (workers.length < MAX_WORKERS) workers.push({ puppet: null, actionId: null, progressSec: 0 });
    // Rivals who break through past you, and train for a rematch.
    for (const r of Object.values(raw.rivals ?? {}) as { surgeUntilDay?: number; grudge?: number }[]) {
      r.surgeUntilDay ??= -1;
      r.grudge ??= 0;
    }
    return raw;
  },
  90: (raw) => {
    // A ledger of spirit stones, and the treasures you are looking for and when each was last tempered.
    raw.ledger ??= [];
    if (raw.treasures) {
      raw.treasures.wanted ??= [];
      for (const t of raw.treasures.owned ?? []) t.temperedDay ??= -1;
    }
    return raw;
  },
  89: (raw) => {
    // A rival vowed to you in a past life came back with their affinity but their rivalry cold, so
    // gifts and time together stayed shut (Fish, with Lin Tian). Only an Eternal Vow (or a courtship
    // since cooled) leaves a rival holding real affinity below Friendly in a life after the first:
    // warm those rivalries to where courting opens.
    if ((raw.legacy?.lives ?? 0) > 0 && raw.companions?.affinity && raw.rivals) {
      for (const [id, affinity] of Object.entries(raw.companions.affinity as Record<string, number>)) {
        const rival = raw.rivals[id];
        if (COMPANION_BY_ID[id]?.kind === 'rival' && rival && affinity >= VOW_REPAIR_AFFINITY && rival.relation < RIVAL_COURT_RELATION) rival.relation = RIVAL_COURT_RELATION;
      }
    }
    return raw;
  },
  88: (raw) => {
    // A set keeps the title and the friends' bonuses too, and says which parts it changes. A set
    // kept before changes what it always did, and leaves the title and the friends as they are.
    for (const set of raw.gearSets ?? []) {
      set.title ??= null;
      set.friends ??= [];
      set.parts ??= { gear: true, belt: true, beasts: set.beasts !== null, treasures: set.treasures !== null, title: false, friends: false };
    }
    return raw;
  },
  87: (raw) => {
    // Wisdom of Age counts the real days a life has lasted. Before now only its age was kept, which
    // counts burned years too; the age is the best guess, to at most what has truly passed.
    if (raw.player) {
      const sinceBirth = Math.max(0, (raw.time?.worldSec ?? 0) - (raw.player.bornWorldSec ?? 0));
      raw.player.livedSec ??= Math.min(sinceBirth, (raw.time?.onlineSec ?? 0) + (raw.time?.offlineSec ?? 0));
    }
    return raw;
  },
  // 68 -> 69: the story can be put aside for later.
  68: (raw) => {
    if (raw.story) raw.story.aside ??= false;
    return raw;
  },
  // 67 -> 68: a story of your own for your cultivator, on the Character page; buried caches.
  67: (raw) => {
    if (raw.player) raw.player.bio ??= '';
    // And the buried caches in the walk, and the Tally Exchange that takes what they hold (Aprix).
    raw.caches ??= { day: -1, dug: [] };
    raw.exchange ??= { week: -1, bought: [] };
    return raw;
  },
  // 66 -> 67: the story's end (Act IV), remembered across lives, and the world each life is born into.
  66: (raw) => {
    if (raw.legacy) raw.legacy.seal ??= null;
    if (raw.story) raw.story.world ??= null;
    return raw;
  },
  // 65 -> 66: a set keeps your beasts and treasures too (Max4, Aprix). A set kept before then has
  // none, and changing into it leaves them as they are.
  65: (raw) => {
    raw.gearSets = (raw.gearSets ?? []).map((set: object) => ({ beasts: null, treasures: null, ...set }));
    return raw;
  },
  // 64 -> 65: furniture of your own in the cave abode's rooms, the layouts you keep of them, and a
  // batch worked by hand at its station.
  64: (raw) => {
    if (raw.abode) {
      raw.abode.placed ??= {};
      raw.abode.layouts ??= {};
    }
    if (raw.crafting) raw.crafting.hand ??= null;
    return raw;
  },
  // 63 -> 64: gear and art sets, and goals you track.
  63: (raw) => {
    raw.gearSets ??= [];
    raw.goals ??= [];
    return raw;
  },
  // 62 -> 63: an abandoned sect mission's place stays empty for a while; a work queue for the
  // professions.
  62: (raw) => {
    if (raw.sect) raw.sect.nextPostAt ??= 0;
    raw.craftQueue ??= [];
    return raw;
  },
  // 61 -> 62: one Dao to move on to becomes a queue of up to five.
  61: (raw) => {
    if (!raw.daoQueue?.length) raw.daoQueue = raw.daoNext ? [raw.daoNext] : [];
    delete raw.daoNext;
    return raw;
  },
  // 60 -> 61: a quality cap per craft. None was set.
  60: (raw) => {
    if (raw.crafting) raw.crafting.qualityCap ??= {};
    return raw;
  },
  // 59 -> 60: spars, tasks and trials with your master, and the cast's breakthroughs told. None yet.
  59: (raw) => {
    if (raw.lineage) {
      raw.lineage.ack ??= 0;
      raw.lineage.favourPts ??= 0;
      raw.lineage.sparDay ??= -1;
      raw.lineage.taskDay ??= -1;
      raw.lineage.task ??= null;
      raw.lineage.lessons ??= [];
    }
    raw.cast ??= { realms: {}, day: -1 };
    return raw;
  },
  // 58 -> 59: your companions ask things of you, and you take to the road together. Nobody had.
  58: (raw) => {
    if (raw.companions) {
      raw.companions.ask ??= null;
      raw.companions.askDay ??= -1;
      raw.companions.outing ??= null;
      raw.companions.outingDoneDay ??= -1;
    }
    return raw;
  },
  // 57 -> 58: a banquet for the sect, and a sect can be disbanded. Neither had happened.
  57: (raw) => {
    if (raw.ownSect) {
      raw.ownSect.banquetDay ??= -1;
      raw.ownSect.disbandedDay ??= -1;
    }
    return raw;
  },
  // 56 -> 57: the slab pays for a place and remembers a First Name held; the Upper Slab, not yet open.
  56: (raw) => {
    if (raw.stele) {
      raw.stele.firstSince ??= -1;
      raw.stele.purseMonth ??= -1;
      raw.stele.checkedDay ??= -1;
    }
    // A beaten sect now waits for your terms; none was waiting.
    for (const r of Object.values(raw.ownSect?.relations ?? {}) as { suing?: boolean }[]) r.suing ??= false;
    raw.upperSlab ??= { openedAt: -1, anchor: 5, place: 30, best: 99, day: -1, fought: [], defendDay: -1, purseMonth: -1, wins: 0, losses: 0 };
    return raw;
  },
  // 55 -> 56: food eaten while tempering, close friends chosen to count, and a domain's Dao chosen.
  // Nobody had chosen any of them.
  55: (raw) => {
    if (raw.physique) raw.physique.autoEat ??= { itemId: null, thresholdPct: 50 };
    if (raw.companions) raw.companions.bonusPick ??= [];
    raw.domainDao ??= null;
    return raw;
  },
  // 54 -> 55: a sect's gate can be closed to newcomers. Every gate was open.
  54: (raw) => {
    if (raw.ownSect) raw.ownSect.gateOpen ??= true;
    return raw;
  },
  // 53 -> 54: a sect's grounds can be expanded. Nobody has yet.
  53: (raw) => {
    if (raw.ownSect) raw.ownSect.grounds ??= 0;
    return raw;
  },
  // 52 -> 53: each auction hall leans to its own town's goods, and towns can be invaded. The board already open belongs to no
  // hall in particular, so any hall may serve it until the next one opens.
  52: (raw) => {
    if (raw.auction) raw.auction.townId ??= null;
    // And invasions: none yet, the first an hour or so after this save is next played.
    raw.invasion ??= { active: null, nextAt: 0, fallen: {}, repelled: 0, lost: 0 };
    return raw;
  },
  // 51 -> 52: refining the Foundation and the Golden Core. Nothing is being refined yet.
  51: (raw) => {
    raw.dantianWork ??= { target: null, progress: 0, retryAt: 0 };
    return raw;
  },
  // 50 -> 51: soul cultivation and the body method. Nobody's soul has woken yet.
  50: (raw) => {
    raw.soul ??= { rank: 0, stage: 0, force: 0, method: null, shakenUntil: 0 };
    raw.bodyMethod ??= null;
    return raw;
  },
  // 49 -> 50: items locked in the ring. Nothing is locked yet.
  49: (raw) => {
    raw.locked ??= [];
    return raw;
  },
  // 48 -> 49: Supreme Inheritance Arts and the Nine Sages. Nobody holds one yet.
  48: (raw) => {
    raw.supreme ??= { owned: {}, belted: null, trials: {} };
    return raw;
  },
  // 47 -> 48: the Opportunities pass: a record of encounters met, encounters that come back, and
  // treasures that remember where a lead pointed. Nothing met is known yet, so the record starts
  // empty; it fills from here.
  47: (raw) => {
    if (raw.opportunities) {
      raw.opportunities.record ??= {};
      raw.opportunities.pending ??= [];
    }
    if (raw.treasures) raw.treasures.leads ??= [];
    return raw;
  },
  // 46 -> 47: gear remembered per path (the Storage Ring pass). Nothing is remembered yet.
  46: (raw) => {
    if (raw.player) raw.player.gearByPath ??= {};
    return raw;
  },
  // 45 -> 46: lifespans rescaled to about a hundred years a realm (data/realms.ts), from millions.
  // Nobody is brought suddenly near the end: a life left with fewer than thirty years past its age
  // under the new lifespan is given them, as years already won.
  45: (raw) => {
    const p = raw.player;
    if (p && typeof p.ageYears === 'number') {
      const base = REALMS[Math.max(0, Math.min(REALMS.length - 1, p.realm ?? 0))].lifespan + (p.lifespanBonus ?? 0);
      if (base - p.ageYears < 30) p.lifespanBonus = (p.lifespanBonus ?? 0) + (p.ageYears + 30 - base);
    }
    raw.stats ??= {};
    return raw;
  },
  // 44 -> 45: the Seclusion pass: a chosen Dao, sealing again, and moments behind the door.
  44: (raw) => {
    raw.seclusion ??= { termId: null, startedDay: -1, startedAt: 0, missed: [], lastTickDay: -1, focus: 'insight' };
    raw.seclusion.daoId ??= null;
    raw.seclusion.repeat ??= false;
    raw.seclusion.momentDays ??= [];
    raw.seclusion.moment ??= null;
    return raw;
  },
  // 43 -> 44: the Gu pass: every Gu held is of its first grade, and no food warning given yet.
  43: (raw) => {
    raw.gu ??= { held: [], nextUid: 1, lastFedDay: -1, refined: 0, starved: 0 };
    for (const g of raw.gu.held ?? []) g.grade ??= 0;
    raw.gu.warnedDay ??= -1;
    return raw;
  },
  // 42 -> 43: the Meridians pass: refining acupoints, none refined yet.
  42: (raw) => {
    raw.gates ??= { opened: [], assault: null };
    raw.gates.refined ??= {};
    raw.gates.refining ??= null;
    return raw;
  },
  // 41 -> 42: the Cave Abode's pass: expanding the grounds, a disciple on guard, and raids.
  41: (raw) => {
    raw.abode ??= { location: 'hollow', rooms: {} };
    raw.abode.expansions ??= 0;
    raw.abode.guard ??= null;
    raw.abode.raid ??= null;
    raw.abode.nextRaidAt ??= -1;
    raw.abode.raidsRepelled ??= 0;
    raw.abode.raidsLost ??= 0;
    raw.abode.lastRaid ??= null;
    return raw;
  },
  // 40 -> 41: the body's thirteen ranks (data/physiqueRanks.ts). Everyone keeps the body they had:
  // an innate body is the Heaven rank under the same id, and no body at all is a Mortal's. Nobody is
  // given ranks; the ranks a realm has passed are quick to catch up on (systems/ascent.ts). Tempering
  // can move on to a next body, none chosen; a fused body is of Grade 3, as it was made.
  40: (raw) => {
    raw.physique ??= { learned: [], bodies: [], focus: null, fused: null };
    raw.physique.next ??= null;
    raw.physique.fusedGrade ??= 3;
    const had: string | null = raw.player?.physique ?? null;
    raw.physique.ascent ??= { target: null, progress: 0, history: had ? [had] : [] };
    return raw;
  },
  // 39 -> 40: the eighty-two Daos in four categories (data/daos.ts). Every new one not begun; the
  // Dao of Life and Death, open for a day, becomes the Dao of Life, its progress kept.
  39: (raw) => {
    raw.daos ??= {};
    const lifeDeath = raw.daos.lifeDeath;
    if (lifeDeath && !raw.daos.life) raw.daos.life = lifeDeath;
    delete raw.daos.lifeDeath;
    for (const id of ALL_DAO_ORDER) raw.daos[id] ??= { level: 0, percent: 0, epiphany: false, confusionSec: 0 };
    if (raw.daoNext === 'lifeDeath') raw.daoNext = 'life';
    if (raw.action?.type === 'contemplate' && raw.action.daoId === 'lifeDeath') raw.action.daoId = 'life';
    return raw;
  },
  // 38 -> 39: the Great Daos of the immortal realms (data/daos.ts), not yet begun; and the Dao to
  // move on to when one fills, none chosen.
  38: (raw) => {
    raw.daos ??= {};
    for (const id of ALL_DAO_ORDER) raw.daos[id] ??= { level: 0, percent: 0, epiphany: false, confusionSec: 0 };
    raw.daoNext ??= null;
    return raw;
  },
  // 37 -> 38: auto-heal holds off for toxicity, and remembers the day it last said so.
  37: (raw) => {
    if (raw.autoHeal) raw.autoHeal.heldDay ??= -1;
    return raw;
  },
  // 36 -> 37: the record of breakthrough attempts on the Cultivation page. It begins now.
  36: (raw) => {
    if (raw.player) raw.player.breakthroughLog ??= [];
    return raw;
  },
  // 35 -> 36: titles (data/titles.ts). None worn yet; the achievements that earn them are kept.
  35: (raw) => {
    if (raw.player) raw.player.title ??= null;
    return raw;
  },
  // 34 -> 35: spare beasts bound into one of their own kind (systems/beasts.ts). None had been.
  34: (raw) => {
    for (const b of raw.beasts?.owned ?? []) b.bound ??= 0;
    return raw;
  },
  // 33 -> 34: the travelling merchants (systems/merchants.ts). Nothing bought from them yet.
  33: (raw) => {
    raw.merchants ??= {};
    return raw;
  },
  // 32 -> 33: your sect's relations with the old sects (systems/diplomacy.ts), filled as needed.
  32: (raw) => {
    if (raw.ownSect) raw.ownSect.relations ??= {};
    return raw;
  },
  // 31 -> 32: the sect's disciples as people (systems/sectLife.ts): a nature each, an empty record,
  // nobody away, nobody bonded, nothing asked. The nature is picked from their number, so it is the
  // same however often the save is loaded.
  31: (raw) => {
    if (raw.sect) {
      raw.sect.innerWeek ??= -1;
      raw.sect.elderMonth ??= -1;
    }
    if (raw.ownSect) {
      raw.ownSect.request ??= null;
      for (const d of raw.ownSect.disciples ?? []) {
        d.trait ??= TRAITS[Math.abs(Number(d.uid) || 0) % TRAITS.length].id;
        d.story ??= [];
        d.away ??= null;
        d.bond ??= null;
      }
    }
    return raw;
  },
  // 30 -> 31: a raid met at the gate in person (systems/raid.ts). No raid was on the road.
  30: (raw) => {
    if (raw.ownSect) raw.ownSect.raid ??= null;
    return raw;
  },
  // 29 -> 30: an array planted and treasures raised in a storm faced in person. A storm saved mid-way
  // had neither.
  29: (raw) => {
    if (raw.storm) {
      raw.storm.array ??= null;
      raw.storm.treasuresUsed ??= [];
      raw.storm.raised ??= null;
    }
    return raw;
  },
  // 28 -> 29: the tribulation faced in person (systems/tribulation.ts). Nobody was in a storm.
  28: (raw) => {
    raw.storm ??= null;
    return raw;
  },
  // 27 -> 28: closeness with your own disciples (data/discipleStories.ts). Those already taken in
  // keep everything and start at the first step, with a life of their own: picked by their number,
  // since a migration has no dice, which is as good as random for a name drawn at a door.
  27: (raw) => {
    const lineage = raw.lineage;
    if (lineage) {
      const backgrounds = ['ashVillage', 'runawayHeir', 'formerBandit', 'willowGate', 'riverChild', 'lateScholar'];
      for (const d of [...(lineage.disciples ?? []), ...(lineage.candidates ?? [])]) {
        d.background ??= backgrounds[Math.abs(d.uid ?? 0) % backgrounds.length];
        d.closeness ??= 0;
        d.read ??= 0;
        d.choice ??= null;
        d.timeDate ??= null;
      }
      lineage.atSide ??= null;
      lineage.giftCheckedAt ??= 0;
    }
    return raw;
  },
  // 26 -> 27: the story (data/story.ts). Its origin and what is already behind the cultivator are
  // worked out when the game loads (systems/story.ts, storyForExistingSave), which needs the whole
  // state and its rules rather than the raw save.
  26: (raw) => {
    raw.story ??= { origin: null, seen: [], queue: [], choices: {} };
    return raw;
  },
  // 25 -> 26: a life's imprints are credited when it ends, not at rebirth (systems/legacy.ts), so
  // they can buy the perks that carry it forward. A save waiting on the end-of-life screen has not
  // had them yet.
  25: (raw) => {
    const legacy = raw.legacy as Raw | undefined;
    const ending = legacy?.ending as Raw | null | undefined;
    if (legacy && ending && typeof ending.imprints === 'number') {
      legacy.imprints = (legacy.imprints ?? 0) + ending.imprints;
      legacy.totalImprints = (legacy.totalImprints ?? 0) + ending.imprints;
    }
    return raw;
  },
  // 24 -> 25: items can be marked as junk and sold together at a market. Nothing is marked yet.
  24: (raw) => {
    raw.junk ??= [];
    return raw;
  },
  // 23 -> 24: friends trade once a week (systems/friendship.ts). Nobody has traded yet.
  23: (raw) => {
    const c = (raw.companions ?? {}) as Raw;
    c.tradeDay ??= {};
    raw.companions = c;
    return raw;
  },
  // 22 -> 23: a term of seclusion is sealed for insight or for qi alone (data/seclusion.ts). Every
  // term before was for insight, so a cultivator sealed in now stays that way.
  22: (raw) => {
    const sec = (raw.seclusion ?? {}) as Raw;
    sec.focus ??= 'insight';
    raw.seclusion = sec;
    return raw;
  },
  // 21 -> 22: a cultivator carries several forged bodies now, not one (data/physiques.ts). The one
  // being forged becomes the first of them, and the one being tempered.
  21: (raw) => {
    const ph = (raw.physique ?? {}) as Raw;
    const acquired = ph.acquired as { id: string; stage: number; progress: number } | null | undefined;
    ph.bodies = acquired ? [acquired] : [];
    ph.focus = acquired ? acquired.id : null;
    delete ph.acquired;
    raw.physique = ph;
    return raw;
  },
  // 20 -> 21: the ladder grew from eight ranks to eighteen — nine in the mortal world and nine
  // above it. Realms 0-6 are untouched, so almost nobody moves.
  //
  // The exception is the old realm 7, "Immortal Ascension", which was the end of the road. The end
  // of the mortal road is now realm 8, "Great Ascension", and Immortal Ascension has become the
  // crossing rather than a rank. Anyone standing on the old last rung is put on the new last rung:
  // the same place in the story, one index along.
  20: (raw) => {
    const p = raw.player as Raw;
    if (typeof p.realm === 'number' && p.realm >= 7) p.realm += 1;
    return raw;
  },

  // 19 -> 20: arts that were learned but never reached the belt.
  //
  // Only a belted technique is ever cast. An art is granted the moment its path level is reached,
  // but nothing ever put it on the belt, so every art a player worked out after character creation
  // sat unused unless they happened to open the loadout and slot it by hand. The engine now belts
  // a new art into a free slot as it is learned; this does the same for arts already earned.
  //
  // Empty slots only. A belt the player arranged themselves is left exactly as they arranged it.
  19: (raw) => {
    const p = raw.player as Raw;
    const loadouts = p.loadouts as Record<string, (string | null)[]> | undefined;
    if (!loadouts) return raw;
    const learned: string[] = Array.isArray(p.learnedTechniques) ? p.learnedTechniques : [];
    const belted: string[] = [];
    for (const art of TECHNIQUE_LIST) {
      if (!art.innate || !learned.includes(art.id)) continue;
      // A path the save has never had a belt for gets one here rather than being skipped: the
      // merge that would create it runs after every migration, which is too late for this.
      const belt = (loadouts[art.path] ??= Array.from({ length: TECHNIQUE_SLOTS }, () => null));
      if (!Array.isArray(belt) || belt.includes(art.id)) continue;
      const slot = belt.indexOf(null);
      if (slot >= 0) {
        belt[slot] = art.id;
        belted.push(art.name);
      }
    }
    if (typeof p.activePath === 'string' && Array.isArray(loadouts[p.activePath])) {
      p.loadout = [...loadouts[p.activePath]];
    }

    // Say so. A technique appearing on the belt between one session and the next, with nothing in
    // the log to explain it, is indistinguishable from a bug — and the player is right to wonder.
    if (belted.length && Array.isArray(raw.log)) {
      raw.log.push({
        // The next id, as the game numbers them. This was once Number.MAX_SAFE_INTEGER - 1, and no
        // line written after it could be told apart (repair() renumbers the saves that carry it).
        id: raw.log.reduce((max: number, e: { id?: unknown } | null) => Math.max(max, Number(e?.id) || 0), 0) + 1,
        time: wallClock(),
        kind: 'realm',
        text: `Arts you had already worked out were not on your belt, so nothing was casting them: ${belted.join(', ')}. They have been placed in the empty slots.`,
      });
    }
    return raw;
  },

  // 18 → 19: the martial paths became the weapon styles. "sword" is now "jian" and "body" is now
  // "quan", carrying their level, their belt and their techniques across unchanged — the path a
  // player has walked for a hundred hours is the same path, under the name it should always have
  // had. Anyone mid-life keeps everything.
  //
  // A weapon style chosen under M16 is deliberately NOT honoured here: moving a sword cultivator
  // onto the spear because they had been practising it would leave them holding a path they have
  // no techniques for. The path is the thing that was real, so the path is what survives.
  18: (raw) => {
    const RENAME: Record<string, string> = { sword: 'jian', body: 'quan' };
    const p = raw.player as Raw;
    if (typeof p.activePath === 'string' && RENAME[p.activePath]) p.activePath = RENAME[p.activePath];

    for (const key of ['paths'] as const) {
      const rec = raw[key] as Raw | undefined;
      if (!rec) continue;
      for (const [from, to] of Object.entries(RENAME)) {
        if (rec[from] !== undefined) {
          rec[to] = rec[from];
          delete rec[from];
        }
      }
    }
    const loadouts = p.loadouts as Raw | undefined;
    if (loadouts) {
      for (const [from, to] of Object.entries(RENAME)) {
        if (loadouts[from] !== undefined) {
          loadouts[to] = loadouts[from];
          delete loadouts[from];
        }
      }
    }

    // The parallel weapon-style system is gone; its arts are ordinary techniques now.
    delete p.weaponStyle;
    delete p.styleLoadout;
    delete (raw as Raw).styles;
    return raw;
  },

  // 15 → 16: Dao comprehension became a percentage of the current level, and levels are now gated
  // on realm. Convert the old absolute insight into the same fraction of the same bar, so nobody
  // loses ground: a Dao sitting on half its old bar is sitting on 50%.
  15: (raw) => {
    const daos = raw.daos as Record<string, { level?: number; insight?: number; percent?: number }> | undefined;
    if (!daos) return raw;
    for (const d of Object.values(daos)) {
      if (typeof d.percent === 'number') continue;
      const level = d.level ?? 0;
      const bar = insightToNext(level);
      d.percent = bar > 0 ? Math.max(0, Math.min(100, ((d.insight ?? 0) / bar) * 100)) : 0;
      delete d.insight;
    }
    return raw;
  },

  1: (raw) => {
    const p = raw.player;
    // Foundation Establishment went from 4 stages to 9 levels.
    if (p.realm === 2) {
      const oldReq = OLD_FOUNDATION_BASE * (1 + 0.35 * p.stage);
      const newStage = FOUNDATION_STAGE_MAP_V1[p.stage] ?? 0;
      const newReq = REALMS[2].stageBaseQi * (1 + 0.35 * newStage);
      p.cultivation = (p.cultivation / oldReq) * newReq;
      p.stage = newStage;
    }
    p.luck = 50;
    // Credit acupoints on routes the player has already outgrown.
    const opened = new Set<string>(['qihai']);
    for (const route of ROUTES) if (route.realmReq < p.realm) route.points.forEach((pt) => opened.add(pt));
    raw.circulation = { ...createInitialState(0, 0).circulation, opened: [...opened] };
    raw.time = { worldSec: raw.playSec ?? 0, onlineSec: raw.playSec ?? 0, offlineSec: 0, realmSec: {} };
    return raw;
  },
  2: (raw) => {
    // Dao insight changed from a cumulative number to level + progress within the level.
    const daos: Raw = {};
    for (const [id, value] of Object.entries(raw.daos ?? {})) {
      const total = typeof value === 'number' ? value : 0;
      const level = daoLevelFromInsight(total);
      daos[id] = { level, insight: Math.min(total - insightForLevel(level), insightToNext(level)), epiphany: false, confusionSec: 0 };
    }
    raw.daos = daos;
    return raw;
  },
  7: (raw) => {
    // The Formation Core adds cave abode formation slots; arrays are not filled by mergeDefaults.
    const slots: unknown[] = raw.formations?.slots ?? [];
    while (slots.length < FORMATION_SLOTS_MAX) slots.push(null);
    if (raw.formations) raw.formations.slots = slots;
    return raw;
  },
  8: (raw) => {
    // Seed the codex with everything the cultivator already holds.
    const items: Record<string, number> = {};
    const note = (id: unknown, qty = 1) => {
      if (typeof id !== 'string' || !ITEMS[id]) return;
      const base = ITEMS[id].baseId ?? id;
      items[base] = (items[base] ?? 0) + qty;
    };
    for (const [id, qty] of Object.entries(raw.bank ?? {})) note(id, Number(qty) || 1);
    for (const id of Object.values(raw.equipment ?? {})) note(id);
    const techniques = Object.fromEntries(((raw.player?.learnedTechniques ?? []) as string[]).map((t) => [t, 1]));
    const beasts: Record<string, number> = {};
    for (const b of (raw.beasts?.owned ?? []) as { species: string }[]) beasts[b.species] = (beasts[b.species] ?? 0) + 1;
    raw.codex = { items, techniques, beasts };
    return raw;
  },
};

// 162 → 163 adds legacy.discipline and legacy.disciplinesKept (data/disciplines.ts). Both come from
// mergeDefaults (none held, none kept), so an older save needs nothing. When this meets the save-164
// branches, nothing is added to their cutover list: mergeDefaults fills these whatever the version.

/** Named roots (the Spirit Roots plan): none found, none woken, no field charged. Part of the 163 cutover (cutover163): it only fills what is missing. */
function fillNamedRoots163(raw: Raw): Raw {
  // Named roots (the Spirit Roots plan, Release 2): none found, none woken, no field charged.
  raw.rootLife = {
    named: null, heat: 0, heatAt: 0, releaseAt: 0, sutraStages: 0, phases: 0, temperSec: 0,
    fireStage: false, waterStage: false, twinSide: null, twinSec: 0, lean: null, leanUntil: 0, seedWorld: null, seedAt: 0, voidQi: 0, emberHeat: 0, emberAt: -1, emberBand: false, salamander: false, marrowRegion: null, marrowLevel: 0, marrowAt: 0, vine: {}, vineDay: -1, vineUsed: 0, ironBlows: 0, ironStore: 0, tideSec: 0, tideAt: 0, tidePhase: -1, steamWins: 0, mirrorWins: 0, springDay: -1, springUsed: 0, originEl: null, star: null, starAt: 0, starLit: false, threadUntil: 0, threadBroken: false, threadLit: false, yellowStacks: 0,
    ...raw.rootLife,
  };
  if (raw.legacy) {
    raw.legacy.rootsFound ??= [];
    raw.legacy.originHeld ??= {};
  }
  return raw;
}

/** The player bug batch (2026-12-05): beast layouts, and the burn price that eases with each realm. Part of the 163 cutover (cutover163): it only fills what is missing. */
function fillBugBatch163(raw: Raw): Raw {
  // Beast layouts (Genocidio, 2026-12-05): none kept yet.
  if (raw.beasts) raw.beasts.layouts ??= [];
  // A burn's price eases with each major realm now: it begins where the share burned stands.
  if (raw.player) raw.player.burnPrice ??= raw.player.lifeBurned ?? 0;
  return raw;
}

/** Season rebirth (2026-12-05): no season cultivator existed in a save before it. Part of the 163 cutover (cutover163): it only fills what is missing. */
function fillSeasonRebirth163(raw: Raw): Raw {
  // Season rebirth (2026-12-05): no season cultivator existed in a save before it (season 1 was cleared).
  if (raw.legacy) raw.legacy.seasonal ??= false;
  return raw;
}

/**
 * The 163 cutover (2026-12-06). Four branches each took saves 162 -> 163 with a fill of their own: the
 * player bug batch, named roots, season rebirth and Treasures Under Heaven. A development save stamped
 * 163 by one of them never ran the others', so the cutover runs every step at 162 and again at 163:
 * whichever branch wrote a 163 save, it gains the rest. Each step only fills what is missing, so running
 * twice changes nothing. Merging another of the four adds its step to this list and nothing else; the
 * merge order does not matter. Once a build at 164 has shipped, the list is closed: later changes take
 * 164 -> 165.
 */
function cutover163(raw: Raw): Raw {
  for (const step of [fillNamedRoots163, fillBugBatch163, seedHeavenlyTreasures, fillSeasonRebirth163, creditLordThisLife]) raw = step(raw);
  return raw;
}

/**
 * Lords are answered each life (2026-12-06): the breakthrough asks for a lord beaten in this life, kept
 * in lordNods, where it used to read the kill counts every life adds to. A save cannot tell which life
 * a kill came from, so a lord of your present realm with any kill counts as beaten in this one: nobody
 * loses a lord they are standing past. Other realms start unanswered, as a new life does.
 */
function creditLordThisLife(raw: Raw): Raw {
  const realm = raw.player?.realm;
  if (typeof realm !== 'number' || !isObject(raw.stats)) return raw;
  const nods = (raw.lordNods ??= []) as { realm: number; by: string; readyDay: number }[];
  if (!Array.isArray(nods) || nods.some((n) => n?.realm === realm && n.by === 'fight')) return raw;
  const stats = raw.stats as Record<string, unknown>;
  if (realmLords(realm).some((m) => Number(stats[`kill_${m.id}`] ?? 0) > 0)) nods.push({ realm, by: 'fight', readyDay: 0 });
  return raw;
}

// 161 → 162 adds legacy.carry, what a life carries forward (systems/carry.ts). It is made only when a
// first deed is recorded, so an older save needs nothing: what it did before is not made up.

/**
 * 162 → 163: Treasures Under Heaven (legacy.heavenlyTreasures). A save keeps only the treasures in
 * this life's vault, each at the place it stands on now, so those places are all it can prove: a
 * treasure eaten, one left behind in a past life, or the places a climber passed on its way up are not
 * guessed at. Only the twenty-four Heavenly places count; an Immortal, founder's or hand-made one does not.
 */
function seedHeavenlyTreasures(raw: Raw): Raw {
  if (!isObject(raw.legacy)) return raw;
  const had = Array.isArray(raw.legacy.heavenlyTreasures) ? (raw.legacy.heavenlyTreasures as unknown[]) : [];
  const owned = isObject(raw.treasures) && Array.isArray(raw.treasures.owned) ? (raw.treasures.owned as unknown[]) : [];
  const ids = [...had, ...owned.map((t) => (isObject(t) ? t.defId : null))];
  raw.legacy.heavenlyTreasures = HEAVENLY_COLLECTION.filter((id) => ids.includes(id));
  return raw;
}

// 11 → 12 adds Heaven and Earth Treasures and your own sect (docs/SPEC.md (M9)). Both slices come
// from mergeDefaults, and their day counters start at 0, which each tick reads as "start today".

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

/**
 * Fill fields added since the save was written, without discarding saved data. `replaced` collects
 * the path of each value that was there but the wrong kind, and so came back as a new game has it
 * (`legacy`, `legacy.pastLives`): the function that decides is the one that reports.
 */
function mergeDefaults(defaults: unknown, saved: unknown, replaced: string[], path = ''): unknown {
  // A number that came back as null, a string or a NaN takes the default instead. JSON cannot carry
  // NaN or Infinity — JSON.stringify writes them as `null` — so a single bad arithmetic result is
  // saved as null and then read back into a field that every later calculation assumes is a number.
  // The guard only fires where the DEFAULT is a number, so genuinely nullable fields are untouched.
  if (typeof defaults === 'number' && (typeof saved !== 'number' || !Number.isFinite(saved))) {
    return defaults;
  }
  // The same for a section of the wrong kind: `player: null`, `buffs: {}`, `log: 5`. Such a save
  // loaded, and the first tick to read the section threw (an audit, 2026-11-25). Only where the
  // DEFAULT is an object or a list, so what may be empty (no activity, no fight) is untouched.
  if ((isObject(defaults) && !isObject(saved)) || (Array.isArray(defaults) && !Array.isArray(saved))) {
    // Not there at all is an older save: the ordinary merge, and nothing to report.
    if (saved !== undefined) replaced.push(path);
    return defaults;
  }
  // And text that came back as something else (nothing at all is left be: some text may be none).
  if (typeof defaults === 'string' && saved !== null && typeof saved !== 'string') return defaults;
  if (!isObject(defaults) || !isObject(saved)) return saved === undefined ? defaults : saved;
  const out: Record<string, unknown> = { ...saved };
  for (const [k, v] of Object.entries(defaults)) {
    out[k] = k in saved ? mergeDefaults(v, saved[k], replaced, path ? `${path}.${k}` : k) : v;
  }
  return out;
}

/** A replaced path in words: `legacy.pastLives` is "past lives (legacy)", `ownSect` is "own sect". */
function partName(path: string): string {
  const words = path.split('.').map((k) => k.replace(/([a-z0-9])([A-Z])/g, '$1 $2').toLowerCase());
  const last = words.pop() ?? '';
  return words.length ? `${last} (${words.join(', ')})` : last;
}

/** Replaced paths as one short list: the first few named, then how many more. */
function listParts(paths: string[], max: number): string {
  const named = paths.slice(0, max).map(partName).join(', ');
  return paths.length > max ? `${named} and ${paths.length - max} more` : named;
}

/** How many replaced parts the Chronicle line names before "and N more", and how many Settings does. */
const PARTS_IN_CHRONICLE = 4;
const PARTS_IN_SETTINGS = 8;

/** The affinity a rival holds above which a cold rivalry in a later life is taken for a vow carried over (migration 89). */
const VOW_REPAIR_AFFINITY = 40;

/** No Chronicle is numbered this high by play (the log keeps 200 lines); an id above it came from a mistake. */
const MAX_LOG_ID = 1e12;

/**
 * Where a save came from, which decides what proves it was not edited. `stored`: this device's own
 * storage and the game's own copies, checked by `sum` when it has one. `export`: an export string,
 * which the game has always written with a `sum`, so one without it was taken out by hand. `cloud`:
 * the account's row, kept as JSONB, which reorders keys, so it carries `csum` over a key-sorted copy
 * (cloudSum) instead; a row without one was written by a build from before it and is not accused.
 */
export type SaveSource = 'stored' | 'export' | 'cloud';

export function upgradeRaw(input: unknown, source: SaveSource = 'stored'): GameState {
  const { state, replaced } = upgrade(input, source);
  sayReplaced(state, replaced, false);
  return state;
}

/**
 * Say which parts were started afresh, as repair() says what it put right. Such a save used to
 * fail to load and be set aside; now it loads, and without this line nothing would tell the player
 * that (say) their past lives came back empty. `keptAside`: the save as it was is in Settings
 * (loadFromStorage), which is only true of a save read from this device.
 */
function sayReplaced(state: GameState, replaced: string[], keptAside: boolean): void {
  if (!replaced.length) return;
  const id = state.log.reduce((max, e) => Math.max(max, e.id), 0) + 1;
  const kept = keptAside ? ' The save as it was is kept in Settings.' : '';
  state.log.push({ id, time: wallClock(), text: `Parts of your save could not be read and were started afresh: ${listParts(replaced, PARTS_IN_CHRONICLE)}.${kept}`, kind: 'warning' });
}

/** The load itself, and the path of every part it had to start afresh, at any depth (mergeDefaults). */
function upgrade(input: unknown, source: SaveSource = 'stored'): { state: GameState; replaced: string[] } {
  if (!isObject(input) || typeof input.version !== 'number') throw new Error('Not a valid save.');
  // A version is a whole number the game has had. 138.5 loaded and was written back as 139.5, which
  // the next load refused as "from a newer version"; a large negative one turned the loop below
  // for seconds, or for ever (an audit, 2026-11-25). A whole number past SAVE_VERSION keeps its own
  // message further down, which unreadableStatus reads.
  if (!Number.isInteger(input.version) || input.version < 0) throw new Error('Not a valid save.');
  let raw = input as Raw;

  // Did this file leave the game the way it came back? A save written before checksums existed has
  // nothing to compare against and is given the benefit of the doubt rather than accused.
  const claimed = typeof raw[SUM_KEY] === 'string' ? (raw[SUM_KEY] as string) : null;
  const claimedCloud = typeof raw[CLOUD_SUM_KEY] === 'string' ? (raw[CLOUD_SUM_KEY] as string) : null;
  const hadSum = SUM_KEY in raw;
  delete raw[SUM_KEY];
  delete raw[CLOUD_SUM_KEY];
  const editedOutside =
    (claimed !== null && claimed !== checksum(JSON.stringify(raw))) ||
    // Every export string the game has written since its first save version carried a sum; one
    // without it had it taken out. Saves older than that have nothing to compare and are not accused.
    (source === 'export' && !hadSum && raw.version >= CHECKSUM_SINCE) ||
    (source === 'cloud' && claimedCloud !== null && claimedCloud !== cloudSum(raw));
  if (raw.version > SAVE_VERSION) throw new Error('This save is from a newer version of the game.');
  for (let v = raw.version; v < SAVE_VERSION; v++) {
    const migrate = migrations[v];
    if (migrate) raw = migrate(raw);
    raw.version = v + 1;
  }
  const replaced: string[] = [];
  const state = mergeDefaults(createInitialState(0, wallClock()), raw, replaced) as GameState;
  padSlotArrays(state);
  repair(state);
  // Once true, it stays true: the point of the mark is that it survives being saved again.
  if (editedOutside) state.edited = true;
  // An edited cultivator is off the public boards (systems/heavenlyRanking.ts, rankingIneligible),
  // whichever way it came in: this device, an import, or a cloud restore of a copy marked elsewhere.
  if (state.edited) state.online.ranked = false;
  return { state, replaced };
}

/**
 * Make a loaded save safe to run, whatever it claims to contain.
 *
 * Every save reaches the game through here: local storage, the cloud, and an export string pasted
 * into the Import box. That last one is the only untrusted input the game has — a string a player
 * was handed by somebody else — and until now it was believed completely. A string claiming
 * `realm: 999` indexes REALMS out of bounds and the game dies on the next frame, which makes
 * "paste this for free levels" a way to brick a stranger's save rather than merely to cheat.
 *
 * This is repair, not anti-cheat. Anyone can still edit their own numbers; it is their game and
 * their save. What it guarantees is that whatever they edit them to, the thing still runs.
 */
/** The most seconds a saved countdown may hold, either way. The longest real one is a day's work. */
const CLOCK_MAX_SEC = 7 * 86_400;
/** The Chronicle keeps this many lines (game.ts, LOG_LIMIT), and a cultivator's name this many letters, with room to spare. */
const LOG_KEPT = 200;
const NAME_KEPT = 40;

function repair(state: GameState): void {
  const p = state.player;
  p.realm = clampIndex(p.realm, REALMS.length);
  p.stage = clampIndex(p.stage, REALMS[p.realm].stageNames.length);
  // A race this version does not know (a hand-edited save) reads as human everywhere: say so in the
  // save too, so the ranking and the profile card never send the server a race it refuses.
  if (!isRaceId(p.race)) p.race = 'human';
  // The Body Road's realm and stage index its tables.
  const road = state.bodyRoad;
  road.realm = clampIndex(road.realm, BODY_TOP + 1);
  road.stage = clampIndex(road.stage, BODY_STAGES + 1);
  if (road.trial && (!Array.isArray(road.trial.forces) || road.trial.index >= road.trial.forces.length)) road.trial = null;
  // A sect disciple's lists are read with spreads on the My Sect page. One that came without them
  // (built by hand, or carried from a device that never had them) took the page down.
  // Pinned worlds are only ever keys, read with .includes and .map.
  const pins = state.legacy.pinnedWorlds;
  state.legacy.pinnedWorlds = Array.isArray(pins) ? [...new Set(pins.filter((k): k is string => typeof k === 'string'))] : [];
  for (const d of state.ownSect?.disciples ?? []) {
    d.trait ??= TRAITS[Math.abs(Number(d.uid) || 0) % TRAITS.length].id;
    if (!Array.isArray(d.story)) d.story = [];
    d.away ??= null;
  }
  // A single NaN anywhere in the numbers spreads through every calculation that touches it and
  // silently ruins a save with no error and nothing in the log to show for it.
  // The tutorial's two lists are read with .includes on every render. A save that carries
  // anything but an array there takes the whole UI down on the first frame.
  const t = state.tutorial;
  if (!Array.isArray(t.announced)) t.announced = [];
  if (!Array.isArray(t.seen)) t.seen = [];
  t.announced = t.announced.filter((k): k is string => typeof k === 'string');
  t.seen = t.seen.filter((k): k is string => typeof k === 'string');
  repairKnown(state);
  repairKept(state);
  scrubNonFinite(state);
  // New Chronicle lines are numbered from the largest id, and the sounds and banners play for a
  // line whose id is above the last one seen. An old migration wrote a line with an id so large
  // that adding one changes nothing, so every later line shared it and nothing played again. A log
  // with an id that cannot be counted past, or that is not a whole positive number, is numbered
  // again from 1 in the order it is in (a line that is not a line at all is dropped).
  if (!state.log.every((e) => isObject(e) && Number.isInteger(e.id) && e.id > 0 && e.id <= MAX_LOG_ID)) {
    state.log = state.log.filter((e) => isObject(e));
    state.log.forEach((e, i) => (e.id = i + 1));
  }
  // No clock of a fight or a piece of work is a day behind or ahead. One a million days behind (a
  // hand-edited save) was made up blow by blow in a single tick, which never ended (security audit, 2026-12-22).
  const sane = (o: object | null | undefined, keys: string[]) => {
    const r = o as Record<string, unknown> | null | undefined;
    if (!isObject(r)) return;
    for (const k of keys) if (typeof r[k] === 'number') r[k] = Math.max(-CLOCK_MAX_SEC, Math.min(CLOCK_MAX_SEC, r[k] as number));
  };
  sane(state.action, ['progressSec']);
  sane(state.combat, ['enemyAttackTimer', 'playerAttackTimer', 'enemyStunSec', 'respawnSec']);
  for (const w of (Array.isArray(state.puppets?.workers) ? state.puppets.workers : []) as unknown[]) sane(w as object, ['progressSec']);
  if (state.log.length > LOG_KEPT) state.log = state.log.slice(-LOG_KEPT);
  if (p.name.length > NAME_KEPT) p.name = p.name.slice(0, NAME_KEPT);
  repairCarry(state);
  // The Imprint rework's records (systems/imprints.ts).
  repairImprints(state);
  const fixed = repairContent(state);
  if (fixed.length) {
    const id = state.log.reduce((max, e) => Math.max(max, e.id), 0) + 1;
    state.log.push({ id, time: wallClock(), text: `Your save named things the game no longer has, and they were put right: ${fixed.join('; ')}.`, kind: 'warning' });
  }
}

/**
 * Every name a save points at that the game reads without a second look: the manual, the path, what
 * is worn and slotted, the beasts, the activity under way and the queue. A save that named a manual
 * the game no longer has loaded, then took the engine down the first time cultivation read it (a
 * review, 2026-11-10). Each unknown name is set to something safe, and said, rather than left to crash.
 */
function repairContent(state: GameState): string[] {
  const fixed: string[] = [];
  const p = state.player;
  if (mergeWorldAliases(state)) fixed.push('small worlds saved under two spellings were joined, keeping the further growth');
  if (!MANUALS[p.manual]) {
    fixed.push('your cultivation manual went back to Basic Breathing');
    p.manual = 'basicBreathing';
  }
  if (!PATHS[p.activePath]) {
    fixed.push('your martial path went back to the sword');
    p.activePath = 'jian';
  }
  if (!Array.isArray(p.learnedTechniques)) p.learnedTechniques = [];
  const known = p.learnedTechniques.filter((id) => typeof id === 'string' && TECHNIQUES[id]);
  if (known.length !== p.learnedTechniques.length) {
    fixed.push('techniques that no longer exist were forgotten');
    p.learnedTechniques = known;
  }
  if (Array.isArray(p.loadout)) {
    p.loadout = p.loadout.map((id) => (id && TECHNIQUES[id] ? id : null));
  }
  for (const slot of Object.keys(state.equipment) as (keyof GameState['equipment'])[]) {
    const id = state.equipment[slot];
    if (id && !ITEMS[id]?.equip) {
      fixed.push(`what was worn as your ${slot} was taken off`);
      state.equipment[slot] = null;
    }
  }
  if (Array.isArray(state.talismanBelt)) state.talismanBelt = state.talismanBelt.map((id) => (id && ITEMS[id] ? id : null));
  const owned = state.beasts?.owned;
  if (Array.isArray(owned)) {
    const kept = owned.filter((b) => b && BEAST_BY_ID[b.species]);
    if (kept.length !== owned.length) {
      fixed.push('beasts of a kind the game no longer has were let go');
      state.beasts.owned = kept;
      const uids = new Set(kept.map((b) => b.uid));
      state.beasts.companions = state.beasts.companions.map((uid) => (uid !== null && uids.has(uid) ? uid : null));
    }
  }
  const a = state.action;
  // An activity may be none at all (null), so the merge leaves it be; one that is a bare number,
  // a word or a list is not an activity, and the queue reads it with `in`, which throws on those.
  const actionOk =
    !a ||
    (isObject(a as unknown) &&
      (a.type === 'skill' ? !!SKILL_ACTIONS[a.actionId] : true) &&
      (a.type === 'combat' ? !!MONSTERS[a.monsterId] && REGIONS.some((r) => r.id === a.regionId) : true) &&
      (a.type === 'contemplate' ? !!DAOS[a.daoId] : true) &&
      (a.type === 'dungeon' ? !!DUNGEON_BY_ID[a.dungeonId] : true));
  if (!actionOk) {
    fixed.push('what you were doing stopped, and you meditate');
    state.action = { type: 'meditate' };
    state.combat = null;
  }
  if (!Array.isArray(state.activityQueue)) state.activityQueue = [];
  const jobs = state.activityQueue.filter(
    (j) =>
      j &&
      (j.kind === 'craft'
        ? !!SKILL_ACTIONS[j.actionId]
        : j.kind === 'fight'
          ? !!MONSTERS[j.monsterId] && REGIONS.some((r) => r.id === j.regionId)
          : j.kind === 'dungeon'
            ? !!DUNGEON_BY_ID[j.dungeonId]
            : j.kind === 'timed' && (j.activity !== 'contemplate' || !!(j.daoId && DAOS[j.daoId]))),
  );
  if (jobs.length !== state.activityQueue.length) {
    fixed.push('queued jobs the game no longer knows were taken out');
    state.activityQueue = jobs;
  }
  return fixed;
}

function clampIndex(value: unknown, length: number): number {
  const n = Math.floor(Number(value));
  return Number.isFinite(n) ? Math.max(0, Math.min(n, length - 1)) : 0;
}

/** Replace every NaN and Infinity with 0, everywhere in the tree. */
function scrubNonFinite(node: unknown, seen = new Set<object>()): void {
  if (!isObject(node) && !Array.isArray(node)) return;
  if (seen.has(node as object)) return;
  seen.add(node as object);
  const entries: [string | number, unknown][] = Array.isArray(node)
    ? node.map((v, i) => [i, v])
    : Object.entries(node as Record<string, unknown>);
  for (const [key, value] of entries) {
    if (typeof value === 'number') {
      if (!Number.isFinite(value)) (node as Record<string | number, unknown>)[key] = 0;
    } else {
      scrubNonFinite(value, seen);
    }
  }
}

/** mergeDefaults keeps saved arrays as-is, so top up fixed-size slot arrays that have grown since the save. */
function padSlotArrays(state: GameState): void {
  const defaults = createInitialState(0, 0);
  const pad = <T>(arr: T[], template: T[], make: () => T) => {
    while (arr.length < template.length) arr.push(make());
  };
  pad(state.formations.slots, defaults.formations.slots, () => null);
  pad(state.beasts.incubators, defaults.beasts.incubators, () => null);
  pad(state.beasts.companions, defaults.beasts.companions, () => null);
  pad(state.puppets.workers, defaults.puppets.workers, () => ({ puppet: null, actionId: null, progressSec: 0 }));
  pad(state.talismanBelt, defaults.talismanBelt, () => null);
  pad(state.treasures.attuned, defaults.treasures.attuned, () => null);
}

export function deserialize(json: string): GameState {
  return upgradeRaw(JSON.parse(json));
}

/**
 * A checksum over the save, so the game can tell whether the file was edited outside it.
 *
 * This is NOT a security boundary and is not pretending to be one. The game runs entirely in the
 * browser and this function ships inside it, so anyone determined enough to edit a save can just as
 * easily recompute the number — and that is fine, because it is their save and their game, and
 * there is no ladder for them to climb over anybody with it. What it does is make editing a
 * deliberate act rather than something you can do by opening devtools and changing a 7 to a 9, and
 * it gives an honest answer to "was this save modified?" when one is needed.
 *
 * cyrb53, chosen because it has to run synchronously on every save and every load. SubtleCrypto is
 * async, which would put a promise in the middle of the save path for no benefit that survives the
 * paragraph above.
 */
function checksum(text: string): string {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < text.length; i++) {
    const ch = text.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}

/** The field the checksum lives in. It is excluded from its own calculation, obviously. */
const SUM_KEY = 'sum';
/** The cloud row's checksum (cloudSum). Kept apart from `sum`, which depends on key order. */
const CLOUD_SUM_KEY = 'csum';
/** The first save version the game ever wrote (the repository's first commit); every export since has a `sum`. */
const CHECKSUM_SINCE = 21;

/** The same value written with every object's keys sorted, so JSONB's reordering cannot change it. */
function sortedJson(value: unknown): string {
  return JSON.stringify(value, (_key, v: unknown) => {
    if (!v || typeof v !== 'object' || Array.isArray(v)) return v;
    const sorted: Record<string, unknown> = {};
    for (const k of Object.keys(v).sort()) sorted[k] = (v as Record<string, unknown>)[k];
    return sorted;
  });
}

/**
 * The checksum a cloud row carries (platform/cloudSaves.ts). The row is JSONB, which stores keys in
 * its own order and numbers as numerics, so `sum` (over the text as written) would accuse every
 * honest player; this one is over the parsed values with sorted keys, which survive that round trip.
 * The same caveat as checksum(): it notices an edit, it does not prevent one.
 */
export function cloudSum(state: unknown): string {
  return checksum(sortedJson(state));
}

/** The state as the cloud row holds it: with its cloudSum alongside. */
export function withCloudSum(state: GameState): GameState & { [CLOUD_SUM_KEY]: string } {
  return { ...state, [CLOUD_SUM_KEY]: cloudSum(state) };
}

export function serialize(state: GameState): string {
  // `edited` is deliberately inside the checksum: clearing the flag by hand is itself an edit.
  const body = JSON.stringify(state);
  return `{"${SUM_KEY}":"${checksum(body)}",${body.slice(1)}`;
}

export function exportString(state: GameState): string {
  const bytes = new TextEncoder().encode(serialize(state));
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
}

export function importString(str: string): GameState {
  const bin = atob(str.trim());
  const bytes = Uint8Array.from(bin, (ch) => ch.charCodeAt(0));
  return upgradeRaw(JSON.parse(new TextDecoder().decode(bytes)), 'export');
}

/**
 * Write the save to this device. Returns whether it was written: storage can be full or blocked
 * (private mode, a quota), and the game kept running as if it had saved, with nothing to say the
 * progress would be gone when the tab closed (a review, 2026-11-10). The caller says so now.
 */
export function saveToStorage(state: GameState, key: string): boolean {
  try {
    localStorage.setItem(key, serialize(state));
    return true;
  } catch {
    return false;
  }
}

/**
 * Where a save this device could not read is set aside. Whoever asked for it starts afresh, and the
 * fresh game is saved over the same key; without this the old save went with it, for good. Kept so
 * it can be exported (Settings) and recovered.
 */
export function unreadableKeyFor(key: string): string {
  return `${key}:unreadable`;
}

export function loadFromStorage(key: string): GameState | null {
  let json: string | null;
  try {
    json = localStorage.getItem(key);
  } catch {
    return null;
  }
  if (!json) return null;
  try {
    const { state, replaced } = upgrade(JSON.parse(json));
    // A save that loads only because a section was started afresh is kept as it was too, before the
    // game can save the repaired one over it: the section may have held what cannot be earned again.
    sayReplaced(state, replaced, replaced.length > 0 && setAside(key, json));
    return state;
  } catch {
    setAside(key, json);
    return null;
  }
}

/** Keep the save as it was under the set-aside key, unless that very text is there already. Whether it is kept. */
function setAside(key: string, json: string): boolean {
  try {
    if (localStorage.getItem(unreadableKeyFor(key)) !== json) localStorage.setItem(unreadableKeyFor(key), json);
    return true;
  } catch {
    // Storage full or gone: nothing more can be done here.
    return false;
  }
}

/** The save set aside as unreadable under this key, as an export string, or null if there is none. */
export function unreadableExport(key: string): string | null {
  try {
    const json = localStorage.getItem(unreadableKeyFor(key));
    if (!json) return null;
    let bin = '';
    for (const b of new TextEncoder().encode(json)) bin += String.fromCharCode(b);
    return btoa(bin);
  } catch {
    return null;
  }
}

/**
 * Whether the save set aside under this key can be read by this build. A save from a newer version
 * is set aside by an older page (an itch tab still on last week's build, Zacksterkills 2026-11-12),
 * and the build after can read it: then it can be restored where it is, with no string to move.
 *
 * A copy that loads only because parts were started afresh (loadFromStorage keeps those too) is
 * "partly": the game carried on without those parts, and restoring the copy would bring back the
 * same repaired save, roll back what was played since, and forget the copy, the one place those
 * parts still are. It is one to save as a file and send in (unreadableParts names the parts).
 */
export function unreadableStatus(key: string): 'readable' | 'partly' | 'newer' | 'broken' | null {
  let json: string | null;
  try {
    json = localStorage.getItem(unreadableKeyFor(key));
  } catch {
    return null;
  }
  if (!json) return null;
  try {
    return upgrade(JSON.parse(json)).replaced.length ? 'partly' : 'readable';
  } catch (e) {
    return /newer version/.test((e as Error).message) ? 'newer' : 'broken';
  }
}

/**
 * The parts of the save set aside under this key that could not be read, in words and as one short
 * list ("past lives (legacy), owned (treasures) and 2 more"). Null when there are none, or when
 * there is no such save or it cannot be read at all.
 */
export function unreadableParts(key: string): string | null {
  try {
    const json = localStorage.getItem(unreadableKeyFor(key));
    if (!json) return null;
    const { replaced } = upgrade(JSON.parse(json));
    return replaced.length ? listParts(replaced, PARTS_IN_SETTINGS) : null;
  } catch {
    return null;
  }
}

/** Forget the save set aside under this key, once it has been restored. */
export function clearUnreadable(key: string): void {
  try {
    localStorage.removeItem(unreadableKeyFor(key));
  } catch {
    // Storage gone: nothing to clear.
  }
}

export function clearStorage(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch {
    // ignore
  }
}
