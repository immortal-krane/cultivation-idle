import { useState } from 'react';
import { CAVE_HEAVEN_DENSITY, CAVE_HEAVEN_LEVELS } from '../data/abode';
import { ALL_DAO_ORDER, DAOS, MAX_DAO_LEVEL, type DaoId } from '../data/daos';
import { ITEMS } from '../data/items';
import { REALMS } from '../data/realms';
import { SKILLS } from '../data/skills';
import {
  ART_COST,
  ART_DAOS,
  ART_LEVELS,
  ART_NAME_MAX,
  ART_REALM,
  artBlocker,
  AVATAR_REALM,
  isShadow,
  SHADOW_SPEED,
  AVATAR_SPEED,
  campaignLeft,
  EDICT_REALM,
  edictBlocker,
  EDICTS,
  GUARD_POWER,
  guardCost,
  landTributeBlocker,
  recruitBlocker,
  RETINUE_MAX,
  RETINUE_REALM,
  TERRITORY_REALM,
  territoryBlocker,
  territoryChallenged,
  tributeOfLand,
  type Edict,
  avatarChoices,
  CAVE_HEAVEN_REALM,
  caveHeavenBlocker,
  caveHeavenCost,
  GOLDEN_HEAL,
  GOLDEN_REALM,
  goldenBodyReady,
  karmicThreads,
  LAW_COST,
  LAW_LEVELS,
  lawModifiers,
  LAW_REALM,
  lawBlocker,
  lawName,
  lawSlots,
  THREAD_GIFTS,
  THREAD_REALM,
  threadBlocker,
  LECTURE_MIN_LEVEL,
  LECTURE_REALM,
  lectureBlocker,
  lectureCrowd,
  RIFT_BEASTS,
  RIFT_REALM,
  riftBeasts,
  riftBlocker,
  riftRegions,
} from '../engine/systems/immortal';
import { currentRegionId, regionName } from '../engine/systems/place';
import { ModifierList } from './components';
import { ImmortalNow } from './ImmortalNow'; // the Foundations audit, 8 Dec 2026
import { duration, fmt } from './format';
import { useGame } from './useGame';

/**
 * What the immortal realms have of their own (systems/immortal.ts), on the Cultivation page: Void
 * Rifts from Void Refinement, an avatar from Body Integration, Dao lectures from Great Ascension, a
 * cave heaven from Earth Immortal, karmic threads from Heaven Immortal, Laws from True Immortal,
 * the golden body from Golden Immortal, a territory from Immortal Lord, a retinue from Immortal
 * King, edicts from Immortal Emperor, and an art of your own from Immortal Venerate.
 * Each shows from its own realm, as the realms past Dao Ancestor's do (BeyondHeaven.tsx).
 */
export function ImmortalPowers() {
  const game = useGame();
  const realm = game.state.player.realm;
  if (realm < RIFT_REALM) return null;
  return (
    <>
      {/* What needs you now, first (the Foundations audit, 8 Dec 2026) */}
      <ImmortalNow />
      <VoidRifts />
      {realm >= AVATAR_REALM && <Avatar />}
      {realm >= LECTURE_REALM && <Lectures />}
      {realm >= CAVE_HEAVEN_REALM && <CaveHeaven />}
      {realm >= THREAD_REALM && <Threads />}
      {realm >= LAW_REALM && <Laws />}
      {realm >= GOLDEN_REALM && <GoldenBody />}
      {realm >= TERRITORY_REALM && <Territory />}
      {realm >= RETINUE_REALM && <Retinue />}
      {realm >= EDICT_REALM && <Edicts />}
      {realm >= ART_REALM && <OwnArt />}
    </>
  );
}

function VoidRifts() {
  const game = useGame();
  const s = game.state;
  const now = Date.now();
  const open = riftRegions(s, now);
  const here = currentRegionId(s);
  const blocked = riftBlocker(s, now);
  const warden = riftBeasts(s)[RIFT_BEASTS - 1];
  return (
    <section className="panel col" style={{ gap: 6 }}>
      <h2 className="h3" style={{ margin: 0 }}>Void rifts</h2>
      <span className="text-sm">
        From {REALMS[RIFT_REALM].name} a cultivator sees where the void has worn thin. Today rifts are open in{' '}
        <strong>{open.map(regionName).join(' and ')}</strong>. Standing in one, step in once and fight its {RIFT_BEASTS} void beasts one after another,
        your wounds carried from each to the next, to {warden.name.replace(/^The /, 'the ')}. They leave {ITEMS.void_iron.name}, which nothing else
        this side of Heaven Immortal does, and the rare materials of your realm.
      </span>
      <span className="text-sm">
        You are in {regionName(here)}
        {open.includes(here) ? ', where a rift is open.' : '. Travel to a rift on The World.'}
      </span>
      <div>
        <button className="small" disabled={!!blocked} title={blocked ?? undefined} onClick={() => game.stepIntoRift()}>
          Step into the rift
        </button>
      </div>
      {blocked && <span className="muted text-sm">{blocked}</span>}
    </section>
  );
}

/**
 * Your second self: an avatar from Body Integration, on the Cultivation page; before then a shadow of
 * you, on the Seclusion page while the door is sealed (systems/immortal.ts, SHADOW_SPEED).
 */
export function Avatar() {
  const game = useGame();
  const s = game.state;
  const working = s.immortal.avatar.actionId;
  const choices = avatarChoices(s);
  const shadow = isShadow(s);
  return (
    <section className="panel col" style={{ gap: 6 }}>
      <h2 className="h3" style={{ margin: 0 }}>{shadow ? 'Your shadow' : 'Your avatar'}</h2>
      {shadow ? (
        <span className="text-sm">
          Sealed in, you can leave a thin shadow of yourself outside the door. It works one gathering profession at {Math.round(SHADOW_SPEED * 100)}% of
          your pace until the door opens, and rests within you after. What it gathers is plain, and what it learns is yours. At{' '}
          {REALMS[AVATAR_REALM].name} it becomes a true avatar, twice as quick, that works whatever you are doing.
        </span>
      ) : (
        <span className="text-sm">
          Body and soul made one can be made two again for a while. Your avatar works one gathering profession at {Math.round(AVATAR_SPEED * 100)}% of
          your pace while you cultivate, fight or travel. What it gathers is plain, as a puppet&rsquo;s is, and what it learns is yours.
        </span>
      )}
      <label className="col text-sm" style={{ gap: 4 }}>
        Its work
        <select value={working ?? ''} onChange={(e) => game.setAvatarWork(e.target.value || null)}>
          <option value="">Resting within you</option>
          {choices.map((a) => (
            <option key={a.id} value={a.id}>
              {SKILLS[a.skill].name}: {a.name}
            </option>
          ))}
        </select>
      </label>
    </section>
  );
}

function Lectures() {
  const game = useGame();
  const s = game.state;
  const known = ALL_DAO_ORDER.filter((id) => (s.daos[id]?.level ?? 0) >= LECTURE_MIN_LEVEL).sort((a, b) => (s.daos[b]?.level ?? 0) - (s.daos[a]?.level ?? 0));
  const [dao, setDao] = useState<DaoId | ''>(known[0] ?? '');
  const chosen = dao && known.includes(dao) ? dao : (known[0] ?? null);
  const blocked = chosen ? lectureBlocker(s, chosen, Date.now()) : `Bring a Dao to level ${LECTURE_MIN_LEVEL} to have something to lecture on.`;
  return (
    <section className="panel col" style={{ gap: 6 }}>
      <h2 className="h3" style={{ margin: 0 }}>Dao lectures</h2>
      <span className="text-sm">
        Once a day a cultivator of {REALMS[LECTURE_REALM].name} can lecture on a Dao they know well. The better you know it, and the more Daos you have mastered, the
        bigger the crowd. You come away understanding it better, with their donations, and with renown for your sect if you lead one.
      </span>
      {known.length > 0 && chosen && (
        <div className="row power-form" style={{ gap: 8, alignItems: 'end', flexWrap: 'wrap' }}>
          <label className="col text-sm" style={{ gap: 4 }}>
            Lecture on
            <select value={chosen} onChange={(e) => setDao(e.target.value as DaoId)}>
              {known.map((id) => (
                <option key={id} value={id}>
                  {DAOS[id].name} (level {s.daos[id].level})
                </option>
              ))}
            </select>
          </label>
          <span className="muted text-sm">About {lectureCrowd(s, chosen).toLocaleString()} would come.</span>
          <button className="small" disabled={!!blocked} title={blocked ?? undefined} onClick={() => game.lectureOn(chosen)}>
            Give the lecture
          </button>
        </div>
      )}
      {blocked && <span className="muted text-sm">{blocked}</span>}
    </section>
  );
}

function CaveHeaven() {
  const game = useGame();
  const s = game.state;
  const level = s.immortal.caveHeaven;
  const blocked = caveHeavenBlocker(s, Date.now());
  const cost = caveHeavenCost(level);
  return (
    <section className="panel col" style={{ gap: 6 }}>
      <h2 className="h3" style={{ margin: 0 }}>Your cave heaven</h2>
      <span className="text-sm">
        From {REALMS[CAVE_HEAVEN_REALM].name} your abode can grow into a small world of its own, a level a day, each thickening its qi by{' '}
        {Math.round(CAVE_HEAVEN_DENSITY * 100)}%, and everything you cultivate at home runs on that qi.
      </span>
      <span className="text-sm">
        Level {level} of {CAVE_HEAVEN_LEVELS}: its qi {Math.round(CAVE_HEAVEN_DENSITY * level * 100)}% thicker than the ground it grew from.
      </span>
      {level < CAVE_HEAVEN_LEVELS && (
        <div>
          <button className="small" disabled={!!blocked} title={blocked ?? undefined} onClick={() => game.growCaveHeaven()}>
            Grow it ({cost.jade} {ITEMS.immortal_jade.name}, {fmt(cost.stones)} stones)
          </button>
        </div>
      )}
      {blocked && <span className="muted text-sm">{blocked}</span>}
    </section>
  );
}

function Threads() {
  const game = useGame();
  const s = game.state;
  const now = Date.now();
  const threads = karmicThreads(s);
  return (
    <section className="panel col" style={{ gap: 6 }}>
      <h2 className="h3" style={{ margin: 0 }}>Karmic threads</h2>
      <span className="text-sm">
        You see the threads that bind you to your rivals: gold to the ones who have become friends, red to the ones who have become enemies. Once a
        day, draw one tighter (its gift is yours for a day) or cut it. A golden thread cut teaches you karma, and costs you some calm. A red one cut
        lets go of the grudge and settles your heart.
      </span>
      <div className="row" style={{ gap: 12, flexWrap: 'wrap' }}>
        {(['gold', 'red'] as const).map((k) => (
          <div key={k} className="col text-sm" style={{ gap: 2 }}>
            <strong>{THREAD_GIFTS[k].name}</strong>
            <ModifierList modifiers={THREAD_GIFTS[k].modifiers} />
          </div>
        ))}
      </div>
      {threads.length === 0 ? (
        <span className="muted text-sm">No one stirs you strongly enough, friend or enemy, for a thread to show.</span>
      ) : (
        threads.map((t) => {
          const blocked = threadBlocker(s, t.id, now);
          return (
            <div key={t.id} className="thread-actions">
              <span className={`text-sm ${t.kind === 'gold' ? 'gold' : 'danger-text'}`}>
                {t.kind === 'gold' ? '🟡' : '🔴'} {t.name} ({t.relation > 0 ? '+' : ''}
                {t.relation})
              </span>
              <button className="small" disabled={!!blocked} title={blocked ?? undefined} onClick={() => game.pullThread(t.id, false)}>
                Draw it tighter
              </button>
              <button className="small" disabled={!!blocked} title={blocked ?? undefined} onClick={() => game.pullThread(t.id, true)}>
                Cut it
              </button>
            </div>
          );
        })
      )}
      {threads.length > 0 && threadBlocker(s, threads[0].id, now) && <span className="muted text-sm">{threadBlocker(s, threads[0].id, now)}</span>}
    </section>
  );
}

function Laws() {
  const game = useGame();
  const s = game.state;
  const mastered = ALL_DAO_ORDER.filter((id) => (s.daos[id]?.level ?? 0) >= MAX_DAO_LEVEL);
  const [a, setA] = useState<DaoId | ''>('');
  const [b, setB] = useState<DaoId | ''>('');
  const blocked = a && b ? lawBlocker(s, a, b) : 'Choose two mastered Daos.';
  const slots = lawSlots(s);
  return (
    <section className="panel col" style={{ gap: 6 }}>
      <h2 className="h3" style={{ margin: 0 }}>Laws</h2>
      <span className="text-sm">
        Two Daos mastered to the last level can be fused into a Law, a tier above the Daos: it gives what both give again, as if each had{' '}
        {LAW_LEVELS} levels more. You can hold {slots} {slots === 1 ? 'Law' : 'Laws'} now{slots < 3 ? ' (a second at Immortal Lord, a third at Immortal Emperor)' : ''}. Each takes{' '}
        {LAW_COST} {ITEMS.void_iron.name} to fuse, and a Law can be let go to free its Daos.
      </span>
      {s.immortal.laws.map((law, i) => (
        <div key={law.join()} className="spread" style={{ gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <span className="jade text-sm">⚖️ {lawName(law)}</span>
          <button className="small" onClick={() => game.dissolveLaw(i)}>
            Let it come apart
          </button>
        </div>
      ))}
      {s.immortal.laws.length >= slots ? (
        <span className="muted text-sm">All Law slots are full. Release a Law to fuse another.</span>
      ) : mastered.length < 2 ? (
        <span className="muted text-sm">Master two Daos to the last level to fuse them.</span>
      ) : (
        <div className="row power-form" style={{ gap: 8, alignItems: 'end', flexWrap: 'wrap' }}>
          {[
            { v: a, set: setA, label: 'First Dao' },
            { v: b, set: setB, label: 'Second Dao' },
          ].map((x) => (
            <label key={x.label} className="col text-sm" style={{ gap: 4 }}>
              {x.label}
              <select value={x.v} onChange={(e) => x.set(e.target.value as DaoId)}>
                <option value="">Choose one</option>
                {mastered.map((id) => (
                  <option key={id} value={id}>
                    {DAOS[id].name}
                  </option>
                ))}
              </select>
            </label>
          ))}
          <button className="small" disabled={!!blocked} title={blocked ?? undefined} onClick={() => a && b && game.fuseLaw(a, b)}>
            Fuse them
          </button>
        </div>
      )}
      {/* What the pair would give, before you fuse it (roadmap stage 40, Aaru). */}
      {s.immortal.laws.length < slots && a && b && a !== b && (
        <div className="col" style={{ gap: 2 }}>
          <span className="text-sm">The {lawName([a, b])} would give:</span>
          <ModifierList modifiers={lawModifiers([a, b])} />
        </div>
      )}
      {s.immortal.laws.length > 0 && (
        <details>
          <summary className="faint text-xs" style={{ cursor: 'pointer' }}>
            What your Laws give now
          </summary>
          {s.immortal.laws.map((law) => (
            <div key={law.join()} className="col" style={{ gap: 2, marginTop: 4 }}>
              <span className="text-xs">{lawName(law)}</span>
              <ModifierList modifiers={lawModifiers(law)} />
            </div>
          ))}
        </details>
      )}
      {s.immortal.laws.length < slots && blocked && mastered.length >= 2 && <span className="muted text-sm">{blocked}</span>}
    </section>
  );
}

function GoldenBody() {
  const game = useGame();
  const ready = goldenBodyReady(game.state, Date.now());
  return (
    <section className="panel col" style={{ gap: 6 }}>
      <h2 className="h3" style={{ margin: 0 }}>Your golden body</h2>
      <span className="text-sm">
        Once a day, a blow in a fight that would have killed you breaks on your golden body instead, and leaves you standing with{' '}
        {Math.round(GOLDEN_HEAL * 100)}% of your vitality.
      </span>
      <span className={`text-sm ${ready ? 'jade' : 'muted'}`}>{ready ? 'It is whole, and will hold today.' : 'It has held once today. It will hold again tomorrow.'}</span>
    </section>
  );
}

function Territory() {
  const game = useGame();
  const s = game.state;
  const now = Date.now();
  const t = s.immortal.territory;
  const claim = territoryBlocker(s);
  const challenged = territoryChallenged(s, now);
  const tribute = t.regionId ? tributeOfLand(s) : null;
  const blocked = landTributeBlocker(s, now);
  return (
    <section className="panel col" style={{ gap: 6 }}>
      <h2 className="h3" style={{ margin: 0 }}>Your territory</h2>
      <span className="text-sm">
        From {REALMS[TERRITORY_REALM].name} you can rule a region of the Upper Lands: stand in it to claim it. Once a day it sends tribute, of
        what grows there and spirit stones. Every few days other immortals come for it. Until you meet them the tribute waits, and if they beat
        you they plunder it for two days.
      </span>
      {t.regionId ? (
        <span className="jade text-sm">You rule {regionName(t.regionId)}.</span>
      ) : (
        <span className="muted text-sm">You rule no land yet.</span>
      )}
      <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
        <button className="small" disabled={!!claim} title={claim ?? undefined} onClick={() => game.claimTerritory()}>
          {claim ? 'Claim the land you stand in' : t.regionId ? `Rule ${regionName(currentRegionId(s))} instead` : `Claim ${regionName(currentRegionId(s))}`}
        </button>
        {t.regionId && (
          <button className="small" disabled={!!blocked} title={blocked ?? undefined} onClick={() => game.collectLandTribute()}>
            Take its tribute
          </button>
        )}
        {challenged && (
          <button className="small primary" onClick={() => game.defendTerritory()}>
            Meet the immortals at your border
          </button>
        )}
      </div>
      {tribute && tribute.items.length > 0 && (
        <span className="muted text-sm">
          A day&rsquo;s tribute: {tribute.items.map((i) => `${i.qty}× ${ITEMS[i.itemId].name}`).join(', ')}, and {fmt(tribute.stones)} stones.
        </span>
      )}
      {challenged && <span className="warning-text text-sm">Immortals have come for your land today.</span>}
      {t.regionId && blocked && !challenged && <span className="muted text-sm">{blocked}</span>}
      {!t.regionId && claim && <span className="muted text-sm">{claim}</span>}
    </section>
  );
}

function Retinue() {
  const game = useGame();
  const s = game.state;
  const blocked = recruitBlocker(s);
  const cost = guardCost(s.immortal.retinue.length);
  return (
    <section className="panel col" style={{ gap: 6 }}>
      <h2 className="h3" style={{ margin: 0 }}>Your retinue</h2>
      <span className="text-sm">
        An Immortal King raises immortal guards, up to {RETINUE_MAX}. A guard at your side fights beside you, striking for{' '}
        {Math.round(GUARD_POWER * 100)}% of your attack. One sent on campaign rides out for eight hours and comes back with Dao Fragments and spirit
        stones.
      </span>
      {s.immortal.retinue.map((g, i) => {
        const left = campaignLeft(s, i);
        return (
          <div key={`${g.name}-${i}`} className="spread" style={{ gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <span className="text-sm" style={{ minWidth: '12em' }}>
              🛡️ {g.name}: {left === null ? 'at your side' : left > 0 ? `on campaign, back in ${duration(left)}` : 'back from campaign'}
            </span>
            {left === null && (
              <button className="small" onClick={() => game.sendGuard(i)}>
                Send on campaign
              </button>
            )}
            {left === 0 && (
              <button className="small primary" onClick={() => game.welcomeGuard(i)}>
                Welcome them back
              </button>
            )}
          </div>
        );
      })}
      {s.immortal.retinue.length < RETINUE_MAX && (
        <div>
          <button className="small" disabled={!!blocked} title={blocked ?? undefined} onClick={() => game.recruitGuard()}>
            Raise a guard ({cost.fragments} {ITEMS.dao_fragment.name}s, {fmt(cost.stones)} stones)
          </button>
        </div>
      )}
      {blocked && s.immortal.retinue.length < RETINUE_MAX && <span className="muted text-sm">{blocked}</span>}
    </section>
  );
}

function Edicts() {
  const game = useGame();
  const blocked = edictBlocker(game.state, Date.now());
  return (
    <section className="panel col" style={{ gap: 6 }}>
      <h2 className="h3" style={{ margin: 0 }}>Edicts</h2>
      <span className="text-sm">Once a day an Immortal Emperor decrees one rule of their world changed, and for a day it is.</span>
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(min(220px, 100%), 1fr))' }}>
        {(Object.keys(EDICTS) as Edict[]).map((k) => (
          <button key={k} className="card clickable col" style={{ gap: 4, textAlign: 'left' }} disabled={!!blocked} title={blocked ?? undefined} onClick={() => game.issueEdict(k)}>
            <strong>{EDICTS[k].name}</strong>
            <ModifierList modifiers={EDICTS[k].modifiers} />
          </button>
        ))}
      </div>
      {blocked && <span className="muted text-sm">{blocked}</span>}
    </section>
  );
}

function OwnArt() {
  const game = useGame();
  const s = game.state;
  const art = s.immortal.art;
  const mastered = ALL_DAO_ORDER.filter((id) => (s.daos[id]?.level ?? 0) >= MAX_DAO_LEVEL);
  const [name, setName] = useState(art?.name ?? '');
  const [daos, setDaos] = useState<(DaoId | '')[]>(art ? [...art.daos] : ['', '', '']);
  const chosen = daos.filter((d): d is DaoId => !!d);
  const blocked = artBlocker(s, name, chosen, Date.now());
  return (
    <section className="panel col" style={{ gap: 6 }}>
      <h2 className="h3" style={{ margin: 0 }}>An art of your own</h2>
      <span className="text-sm">
        An Immortal Venerate writes an art of their own: named by you, built from {ART_DAOS} Daos you have mastered, and giving what each gives again,
        as if it had {ART_LEVELS} levels more. It takes {ART_COST} {ITEMS.dao_fragment.name}s to write, and a week to settle before it can be
        written again.
      </span>
      {art && <span className="jade text-sm">✒️ The {art.name}, of the {art.daos.map((id) => DAOS[id]?.name ?? id).join(', the ')}.</span>}
      <label className="col text-sm" style={{ gap: 4 }}>
        Its name
        <input type="text" value={name} maxLength={ART_NAME_MAX} placeholder="Nine Rivers Sword Canon" onChange={(e) => setName(e.target.value)} />
      </label>
      <div className="row power-form" style={{ gap: 8, flexWrap: 'wrap', alignItems: 'end' }}>
        {daos.map((d, i) => (
          <label key={i} className="col text-sm" style={{ gap: 4 }}>
            Dao {i + 1}
            <select value={d} onChange={(e) => setDaos((all) => all.map((x, j) => (j === i ? (e.target.value as DaoId | '') : x)))}>
              <option value="">Choose one</option>
              {mastered.map((id) => (
                <option key={id} value={id}>
                  {DAOS[id].name}
                </option>
              ))}
            </select>
          </label>
        ))}
        <button className="small" disabled={!!blocked} title={blocked ?? undefined} onClick={() => game.writeArt(name, chosen)}>
          {art ? 'Write it again' : 'Write it'}
        </button>
      </div>
      {blocked && <span className="muted text-sm">{blocked}</span>}
    </section>
  );
}
