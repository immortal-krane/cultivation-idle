import { an } from '../../engine/numText';
import { Fragment } from 'react';
import { GameIcon } from '../art/GameIcon';
import { guArt } from '../art/gameArt';
import { FOOD_WARNING_DAYS, GU_BY_ID, GU_GRADE_MULT, GU_LIST, GU_MAX_GRADE, GU_UNLOCK_TAMING_LEVEL, KILLER_MOVES, STARVE_DAYS } from '../../data/gu';
import { ITEMS } from '../../data/items';
import { realmTitle } from '../../data/realms';
import { DAY_REAL_SEC } from '../../data/time';
import {
  activeKillerMoves,
  capacity,
  dailyUpkeep,
  daysOfFood,
  guDef,
  guCanStarve,
  guUnlocked,
  hungriestGu,
  potencyOf,
  refineBlocker,
  upkeepOf,
  upwardBlocker,
  upwardCost,
  used,
  weightOf,
} from '../../engine/systems/gu';
import { PageGlyph } from '../art/Art';
import { Bar, ConfirmButton, ItemQty, ModifierList, PageHeader, PageTabs } from '../components';
import { ItemName } from '../ItemTip';
import { usePageTab } from '../usePageTab';
import { duration, fmt, fmtInt } from '../format';
import { useGame } from '../useGame';
import { haveForCost } from '../../engine/systems/inventory';
import { JumpLinks } from '../JumpLinks';
// The Foundations audit, 8 Dec 2026.
import { GuLarderPanel } from '../FoundationsClarity';

/** In-game days as the real time they take: a Gu eats once an in-game day, which is four real minutes. */
const realTime = (days: number) => duration(days * DAY_REAL_SEC);

const GU_TAB_IDS = ['held', 'refine'] as const;
const GU_TABS = [
  ['held', 'What you hold'],
  ['refine', 'What you could refine'],
] as const;

export function GuPage() {
  const game = useGame();
  const s = game.state;
  const unlocked = guUnlocked(s);
  const [tab, setTab] = usePageTab('gu', GU_TAB_IDS, 'held');

  return (
    <div>
      <PageHeader
        icon={<PageGlyph name="gu" size={32} />}
        title="Gu Cultivation"
        subtitle="Humans are the spirit of all living things; Gu are the essence of heaven and earth. Each one grants exactly one ability, and each one eats every single day."
      />

      {!unlocked ? (
        <section className="panel col">
          <h2 className="h3">You do not know how yet</h2>
          <p className="muted">
            Refining something that is alive, and keeping it alive inside you, wants Beast Taming{' '}
            {GU_UNLOCK_TAMING_LEVEL}. Until then the worms would simply eat you.
          </p>
        </section>
      ) : (
        <>
          <JumpLinks
            links={[
              { id: 'gu-aperture', label: 'Aperture' },
              ...(tab === 'held' ? [{ id: 'gu-held', label: 'Your Gu' }, { id: 'gu-moves', label: 'Killer moves' }] : [{ id: 'gu-refinery', label: 'Refinery' }]),
            ]}
          />
          <div id="gu-aperture" tabIndex={-1} className="jump-target">
            <Aperture />
          </div>
          <PageTabs label="Gu" tabs={GU_TABS} value={tab} onChange={setTab} />
          {tab === 'held' && (
            <>
              <div id="gu-held" tabIndex={-1} className="jump-target">
                {/* Food left in real time, ordinary and protected Gu apart (the Foundations audit, 8 Dec 2026). */}
                <GuLarderPanel />
                <Held />
              </div>
              <div id="gu-moves" tabIndex={-1} className="jump-target">
                <KillerMoves />
              </div>
            </>
          )}
          {tab === 'refine' && (
            <div id="gu-refinery" tabIndex={-1} className="jump-target">
              <Refinery />
            </div>
          )}
        </>
      )}
    </div>
  );
}

function Aperture() {
  const game = useGame();
  const s = game.state;
  const bill = dailyUpkeep(s);
  const short = bill.filter((b) => b.have < b.qty);

  return (
    <div className="two-col mb-4">
      <section className="panel col">
        <h2 className="h3">The aperture</h2>
        <Bar
          kind="violet"
          value={used(s)}
          max={capacity(s)}
          label={`${used(s)} of ${capacity(s)} taken`}
          ariaLabel="Aperture capacity"
          tall
        />
        <span className="muted text-sm detail-2">
          Rank is weight: a rank 5 Gu takes five times the room a rank 1 does, so you cannot hold them all.
          The aperture widens with your realm and with tempered spiritual sense.
        </span>
        <div className="kv detail-3">
          <span>Refined</span>
          <span>{s.gu.refined}</span>
          <span>Starved to death</span>
          <span className={s.gu.starved > 0 ? 'danger-text' : ''}>{s.gu.starved}</span>
        </div>
      </section>

      <section className="panel col">
        <h2 className="h3">Today's bill</h2>
        {bill.length === 0 ? (
          <span className="muted">Nothing lives in you yet, so nothing is owed.</span>
        ) : (
          <>
            {/* Never hidden: this is the list that says whether you hold what they eat. */}
            <span className="faint text-xs">A Gu eats once an in-game day: every four real minutes.</span>
            {(() => {
              // The first loss coming, in real time (roadmap stage 52): a dormant Gu's death, or the
              // first food to run out, whichever is sooner, so it can be met before it happens.
              const dying = hungriestGu(s);
              const runsOut = bill
                .map((b) => ({ name: ITEMS[b.itemId]?.name ?? b.itemId, days: Math.floor(b.have / b.qty) }))
                .sort((a, b) => a.days - b.days)[0];
              // At Unity the Dao of Gu keeps a starving Gu alive (The Queen): say so, not a death that will not come.
              if (dying && !dying.canDie)
                return <span className="warning-text text-sm">{dying.name} is dormant for want of food. Your Dao of Gu at Unity keeps it alive; feed it and it wakes.</span>;
              if (dying) return <span className="danger-text text-sm">{dying.name} dies in {realTime(dying.days)} unless it is fed.</span>;
              if (runsOut && runsOut.days < FOOD_WARNING_DAYS * 2)
                return <span className="warning-text text-sm">First to run out: {runsOut.name}, in {realTime(runsOut.days)}.</span>;
              return null;
            })()}
            <div className="kv gu-bill">
              {bill.map((b) => (
                <Fragment key={b.itemId}>
                  <span>
                    {ITEMS[b.itemId]?.icon} <ItemName id={b.itemId} />
                  </span>
                  <span className={b.have < b.qty ? 'danger-text' : b.have < b.qty * FOOD_WARNING_DAYS ? 'warning-text' : ''}>
                    {b.qty} a day · {fmt(b.have)} held <span className="gu-supply">{realTime(Math.floor(b.have / b.qty))} left</span>
                  </span>
                </Fragment>
              ))}
            </div>
            {short.length > 0 && (
              <span className="danger-text text-sm">
                You cannot cover this. An unfed Gu goes dormant until fed
                {guCanStarve(s) ? `, and dies after ${realTime(STARVE_DAYS)} unfed.` : '. Your Dao of Gu at Unity keeps it from dying.'}
              </span>
            )}
          </>
        )}
      </section>
    </div>
  );
}

function Held() {
  const game = useGame();
  const s = game.state;

  if (!s.gu.held.length) {
    return (
      <section className="panel col">
        <span className="muted">Your aperture is empty. Quieter, and cheaper.</span>
      </section>
    );
  }

  return (
    <div className="grid">
      {s.gu.held.map((inst) => {
        const def = guDef(inst)!;
        const food = daysOfFood(s, inst);
        const eats = upkeepOf(inst, s);
        const grade = inst.grade ?? 0;
        return (
          <section key={inst.uid} className={`card${inst.hungryDays > 0 ? ' locked' : ''}`}>
            <div className="spread">
              <strong>
                <GameIcon src={guArt(def.id)} fallback={def.icon} size={22} /> {def.name}
              </strong>
              <span className="muted text-sm">
                Rank {weightOf(inst)}
                {grade > 0 ? ` · refined ${grade}×` : ''}
              </span>
            </div>
            <span className="muted text-sm">{def.ability}</span>
            <ModifierList modifiers={def.modifiers.map((m) => ({ key: m.key, value: m.value * (inst.hungryDays > 0 ? 1 + GU_GRADE_MULT * grade : potencyOf(inst)) }))} />
            <div className="kv detail-2">
              <span>Eats daily</span>
              <span>
                {eats.qty} <ItemName id={eats.itemId} />
              </span>
              <span>Food left</span>
              {food === Infinity ? (
                <span>Your swarm feeds it: none of yours</span>
              ) : (
                <span className={food < FOOD_WARNING_DAYS ? 'danger-text' : food < FOOD_WARNING_DAYS * 4 ? 'warning-text' : ''}>{realTime(food)}</span>
              )}
            </div>
            {inst.hungryDays > 0 && (
              <span className={guCanStarve(s) ? 'danger-text text-sm' : 'warning-text text-sm'}>
                Dormant for want of food, giving nothing. Feed it and it wakes
                {guCanStarve(s) ? `; left unfed ${realTime(STARVE_DAYS - inst.hungryDays)} more, it dies.` : '. Your Dao of Gu at Unity keeps it alive.'}
              </span>
            )}
            {inst.hungryDays === 0 && food < FOOD_WARNING_DAYS && <span className="warning-text text-sm">Under an hour of food left.</span>}
            <RefineUpward uid={inst.uid} />
            <ConfirmButton
              className="small danger"
              question={`Release the ${def.name}? It does not survive outside you, and refining another costs the same again.`}
              confirm="Release it"
              onConfirm={() => game.releaseGu(inst.uid)}
            >
              Release the {def.name}
            </ConfirmButton>
          </section>
        );
      })}
    </div>
  );
}

function Refinery() {
  const game = useGame();
  const s = game.state;

  return (
    <div className="grid">
      {GU_LIST.filter((def) => def.realmReq === undefined || s.player.realm >= def.realmReq - 3).map((def) => {
        const blocked = refineBlocker(s, def.id);
        const held = s.gu.held.some((g) => g.defId === def.id);
        return (
          <section key={def.id} className={`card${blocked && !held ? ' locked' : ''}`}>
            <div className="spread">
              <strong>
                <GameIcon src={guArt(def.id)} fallback={def.icon} size={22} /> {def.name}
              </strong>
              <span className="muted text-sm">
                Rank {def.rank} · takes {def.rank} of the aperture
              </span>
            </div>
            <span className="muted text-sm">{def.description}</span>
            <span className="muted text-sm">{def.ability}</span>
            <ModifierList modifiers={def.modifiers} />
            <div className="kv detail-2">
              <span>Eats daily</span>
              <span className="warning-text">
                {def.upkeep.qty} <ItemName id={def.upkeep.itemId} />
              </span>
              <span>Beast Taming</span>
              <span>{def.tamingLevel}</span>
              {def.realmReq !== undefined && (
                <>
                  <span>Realm</span>
                  <span>{realmTitle(def.realmReq)}</span>
                </>
              )}
              <span>Spirit stones</span>
              <span>{fmtInt(def.refineCost)}</span>
            </div>
            <div className="row wrap">
              {def.refineInputs.map((i) => (
                <ItemQty key={i.itemId} itemId={i.itemId} qty={i.qty} have={haveForCost(s, i.itemId)} />
              ))}
            </div>
            {held ? (
              <span className="jade text-sm">Already living in you.</span>
            ) : blocked ? (
              <span className="muted text-sm">{blocked}</span>
            ) : (
              <ConfirmButton
                className="primary"
                question={`Refine ${an(def.name)}? It will eat ${def.upkeep.qty} ${ITEMS[def.upkeep.itemId]?.name ?? def.upkeep.itemId} every in-game day (four real minutes) for as long as it lives, and goes dormant without.`}
                confirm="Refine it"
                onConfirm={() => game.refineGu(def.id)}
              >
                Refine
              </ConfirmButton>
            )}
          </section>
        );
      })}
      {s.player.realm < 6 && <span className="faint text-xs">Immortal Gu, ranks 6 to 9, wait in the immortal realms.</span>}
    </div>
  );
}

/** Refine a held Gu upward: its own materials and stones again, a rank heavier and half again as strong. */
function RefineUpward({ uid }: { uid: number }) {
  const game = useGame();
  const s = game.state;
  const inst = s.gu.held.find((g) => g.uid === uid)!;
  const grade = inst.grade ?? 0;
  if (grade >= GU_MAX_GRADE) return <span className="gold text-xs">Refined as far upward as it goes.</span>;
  const cost = upwardCost(inst);
  const blocked = upwardBlocker(s, uid);
  return (
    <details className="detail-2">
      <summary className="muted text-sm" style={{ cursor: 'pointer' }}>
        Refine upward (rank {weightOf(inst) + 1})
      </summary>
      <div className="col stack-1" style={{ marginTop: 6 }}>
        <span className="faint text-xs">
          Another of its kind refined into it: its ability stronger by half of what it first was, a rank heavier in the aperture, and it eats one more a day.
        </span>
        <div className="row wrap">
          <span className={`item-qty ${s.spiritStones < cost.stones ? 'short' : ''}`}>💠 {fmt(cost.stones)}</span>
          {cost.items.map((i) => (
            <ItemQty key={i.itemId} itemId={i.itemId} qty={i.qty} have={haveForCost(s, i.itemId)} />
          ))}
        </div>
        {blocked ? (
          <span className="muted text-xs">{blocked}</span>
        ) : (
          <button className="small primary" style={{ alignSelf: 'flex-start' }} onClick={() => game.refineGuUpward(uid)}>
            Refine it upward
          </button>
        )}
      </div>
    </details>
  );
}

/**
 * Killer moves: Gu held together, all awake, make something none of them does alone. Shown once you
 * hold a Gu, with which you have and which you lack.
 */
function KillerMoves() {
  const game = useGame();
  const s = game.state;
  if (!s.gu.held.length) return null;
  const active = new Set(activeKillerMoves(s).map((k) => k.id));
  const held = new Set(s.gu.held.map((g) => g.defId));
  // Only the moves whose Gu are all within your reach: those you could refine now or hold already.
  const shown = KILLER_MOVES.filter((k) => k.gu.every((id) => held.has(id) || (GU_BY_ID[id].realmReq ?? 0) <= s.player.realm));
  return (
    <section className="panel col mb-4">
      <div className="spread wrap">
        <h2 className="h3">Killer moves</h2>
        <span className="text-sm">{active.size} active</span>
      </div>
      <span className="faint text-xs">Certain Gu held together, all awake, make a killer move on top of their own abilities. A killer move’s growth multiplies your other bonuses rather than adding to them.</span>
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(min(240px, 100%), 1fr))' }}>
        {shown.map((k) => (
          <div key={k.id} className={`card ${active.has(k.id) ? 'active' : 'locked'}`}>
            <strong className={active.has(k.id) ? 'gold' : ''}>
              {k.name}
              {active.has(k.id) && <span className="tag state-tag"> Ready</span>}
            </strong>
            <span className="muted text-xs">{k.description}</span>
            <ModifierList modifiers={k.modifiers} />
            <span className="text-xs">
              {k.gu.map((id, i) => (
                <span key={id}>
                  {i > 0 && ' + '}
                  <span className={held.has(id) ? 'jade' : 'faint'}>{GU_BY_ID[id].name}</span>
                </span>
              ))}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
