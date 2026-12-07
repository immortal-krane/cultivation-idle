// The choices the Imprint rework's nodes ask of you (engine/systems/imprint*.ts), on the Legacy page
// beside what you carry forward. Only nodes engraved, and only those with something to choose or use
// now, are shown; each says what it does in a line and offers the choice.

import type { ReactNode } from 'react';
import { DAOS, MAX_DAO_LEVEL, type DaoId } from '../../data/daos';
import { DAO_ABILITY_BY_DAO } from '../../data/daoAbilities';
import { DEMONS, type DemonSource } from '../../data/heartDemon';
import { FATE_FAMILIES, WORKSHOP_PER_LEVEL, type FateFamily } from '../../data/imprints';
import { ITEMS } from '../../data/items';
import { PERK_BY_ID } from '../../data/legacy';
import { MANUALS } from '../../data/manuals';
import { MERCHANT_BY_ID } from '../../data/merchants';
import { OPPORTUNITY_BY_ID } from '../../data/opportunities';
import { RIVAL_BY_ID } from '../../data/rivals';
import { SKILL_ACTIONS, SKILLS } from '../../data/skills';
import type { SkillId } from '../../data/types';
import { amount } from '../../engine/numText';
import { thirdAnswerDao } from '../../engine/systems/daoRiddle';
import { awakeDaos, breathPair, demonsToAnswer, enlightenedDao, enlightenedOptions, insightTarget, masteredDaos, priorityDao, questionNow, targetName, truthNow } from '../../engine/systems/imprintDao';
import { orderOptions } from '../../engine/systems/imprintCraft';
import { appointmentBlocker } from '../../engine/systems/imprintFortune';
import { familiarFamily, layoutNames, meridianOptions, restStopOpen, retreatCost, retreatOffered, retreatYears } from '../../engine/systems/imprintLife';
import { bargains, bonesOptions, customerMerchant, keptBodyChoice, dawnWay, heldListing, sparPartner, sparPartners, workshopBinding, workshopDaos } from '../../engine/systems/imprintExtras';
import { impNow, owns, prefsNow } from '../../engine/systems/imprints';
import { merchantsHere, merchantStock, merchantVisit } from '../../engine/systems/merchants';
import { inheritBlocker, inheritableSect } from '../../engine/systems/ownSect';
import { apprenticeBlocker } from '../../engine/systems/puppets';
import { skillLevel } from '../../engine/systems/skills';
import { chairTreasure } from '../../engine/systems/legacyPassive';
import { vaultSeed } from '../../engine/systems/carry';
import { seedOptions } from '../../engine/systems/carryVisits';
import { ACQUIRED_BY_ID, PHYSIQUE_STAGE_NAMES } from '../../data/physiques';
import { TREASURE_BY_ID } from '../../data/treasures';
import type { GameState } from '../../engine/state';
import { useGame } from '../useGame';

export function ImprintPanel({ className = '' }: { className?: string }) {
  const s = useGame().state;
  if (s.legacy.ending) return null;
  const rows = ROWS.map((r) => ({ id: r.id, perk: r.perk, show: owns(s, r.perk) && r.shown(s), Body: r.Body })).filter((r) => r.show);
  if (!rows.length) return null;
  return (
    <section className={`panel col ${className}`} aria-label="Your imprints at work">
      <h2>Your imprints at work</h2>
      <span className="muted text-sm">What the nodes you engraved ask of you in this life. Each choice is yours to make, and to leave.</span>
      {rows.map(({ id, perk, Body }) => (
        <div key={id} className="card col stack-1">
          <strong>
            <span aria-hidden="true">{PERK_BY_ID[perk].icon}</span> {PERK_BY_ID[perk].name}
          </strong>
          <Body />
        </div>
      ))}
    </section>
  );
}

function Pick({ label, value, options, onPick }: { label: string; value: string; options: { id: string; text: string }[]; onPick: (id: string) => void }) {
  return (
    <label className="row wrap text-sm" style={{ gap: 6 }}>
      <span>{label}</span>
      <select value={value} onChange={(e) => onPick(e.target.value)} style={{ maxWidth: '100%', minWidth: 0 }}>
        {!options.some((o) => o.id === value) && <option value={value}>Choose…</option>}
        {options.map((o) => (
          <option key={o.id} value={o.id}>
            {o.text}
          </option>
        ))}
      </select>
    </label>
  );
}

function Line({ children }: { children: ReactNode }) {
  return <span className="text-sm">{children}</span>;
}

function Why({ text }: { text: string | null }) {
  return text ? <span className="faint text-xs">{text}</span> : null;
}

function Button({ onClick, disabled, children }: { onClick: () => void; disabled?: boolean; children: ReactNode }) {
  return (
    <button type="button" className="small" onClick={onClick} disabled={disabled}>
      {children}
    </button>
  );
}

const daoOptions = (s: GameState) => awakeDaos(s).map((id) => ({ id, text: DAOS[id].name }));

interface Row {
  id: string;
  perk: string;
  shown: (s: GameState) => boolean;
  Body: () => ReactNode;
}

const ROWS: Row[] = [
  // ── Cultivation ──
  {
    id: 'furnace',
    perk: 'heartOfFurnace',
    shown: () => true,
    Body: function Furnace() {
      const game = useGame();
      const keep = !!prefsNow(game.state).keepBank;
      return (
        <label className="row wrap text-sm" style={{ gap: 6 }}>
          <input type="checkbox" checked={keep} onChange={(e) => game.keepBank(e.target.checked)} />
          <span>Keep the Overflowing Dantian bank. Unticked, a failed breakthrough burns a full bank for a second roll at the same odds, once a realm.</span>
        </label>
      );
    },
  },
  {
    id: 'dawn',
    perk: 'borrowedDawn',
    shown: () => true,
    Body: function Dawn() {
      const game = useGame();
      const s = game.state;
      const way = dawnWay(s);
      const prep = impNow(s).dawnPrep;
      return (
        <>
          <Line>{prep ? `Set aside: +${Math.round(prep * 100)}% on your next breakthrough.` : 'Your first hour away, the next time you leave:'}</Line>
          <Pick
            label="First hour away"
            value={way}
            options={[
              { id: 'progress', text: 'Progress, as ever' },
              { id: 'stability', text: 'Stability: half its Qi for +5% on the next breakthrough' },
            ]}
            onPick={(v) => game.setDawn(v as 'progress' | 'stability')}
          />
        </>
      );
    },
  },
  // ── Dao ──
  {
    id: 'priority',
    perk: 'daoMemory',
    shown: (s) => !!insightTarget(s),
    Body: function Priority() {
      const game = useGame();
      const s = game.state;
      const q = questionNow(s);
      const t = truthNow(s);
      const first = priorityDao(s);
      const order = prefsNow(s).daoPriority ?? [];
      return (
        <>
          <Line>
            {q ? `${targetName(s, q.dao)}: ${q.left} doubled insight${q.left === 1 ? '' : 's'} left in this realm.` : ''}
            {t && t.left > 0 && owns(s, 'qiAndTruth') ? ` Qi and Truth: ${t.left} more after this realm’s first breakthrough.` : ''}
          </Line>
          {awakeDaos(s).length > 0 && (
            <Pick
              label="Dao priority, first"
              value={first ?? ''}
              options={daoOptions(s)}
              onPick={(id) => game.setDaoPriority([id as DaoId, ...order.filter((d) => d !== id)])}
            />
          )}
          <Why text="Doubled insights go to the first awake, unmastered Dao in your priority, and to your own Dao once every awake Dao is mastered. It stays from life to life." />
        </>
      );
    },
  },
  {
    id: 'enlightened',
    perk: 'enlightenedSoul',
    shown: (s) => enlightenedOptions(s).length > 0,
    Body: function Enlightened() {
      const game = useGame();
      const s = game.state;
      const held = enlightenedDao(s);
      return (
        <>
          <Line>{held ? `${DAO_ABILITY_BY_DAO[held]?.name ?? DAOS[held].name} works from birth, outside your slots.` : 'Choose an ability a life before earned: it works from birth, outside your slots.'}</Line>
          <Pick label="Ability" value={held ?? ''} options={enlightenedOptions(s).map((id) => ({ id, text: `${DAO_ABILITY_BY_DAO[id]?.name ?? DAOS[id].name} (${DAOS[id].name})` }))} onPick={(id) => game.chooseEnlightened(id as DaoId)} />
        </>
      );
    },
  },
  {
    id: 'breath',
    perk: 'oneBreathTwoTruths',
    shown: (s) => masteredDaos(s).length >= 2,
    Body: function Breath() {
      const game = useGame();
      const s = game.state;
      const [a, b] = breathPair(s);
      const opts = (not: DaoId) => masteredDaos(s).filter((id) => id !== not).map((id) => ({ id, text: DAOS[id].name }));
      return (
        <>
          <Line>{`The ${DAOS[a].name} and the ${DAOS[b].name} count as at least level 5 from birth.`}</Line>
          <div className="row wrap" style={{ gap: 8 }}>
            <Pick label="First" value={a} options={opts(b)} onPick={(id) => game.chooseBreath(id as DaoId, b)} />
            <Pick label="Second" value={b} options={opts(a)} onPick={(id) => game.chooseBreath(a, id as DaoId)} />
          </div>
        </>
      );
    },
  },
  {
    id: 'riddle',
    perk: 'thirdAnswer',
    shown: (s) => !!thirdAnswerDao(s),
    Body: function Riddle() {
      const game = useGame();
      const s = game.state;
      const on = !!prefsNow(s).riddleAuto;
      const dao = thirdAnswerDao(s);
      return (
        <>
          <label className="row wrap text-sm" style={{ gap: 6 }}>
            <input type="checkbox" checked={on} onChange={(e) => game.setRiddleAuto(e.target.checked)} />
            <span>Let the day’s riddle answer itself, for a quarter of a level’s insight. One you begin yourself is left to you.</span>
          </label>
          {on && <Pick label="Answer for" value={dao ?? ''} options={daoOptions(s).filter((o) => (s.daos[o.id]?.level ?? 0) < MAX_DAO_LEVEL)} onPick={(id) => game.setRiddleAuto(true, id as DaoId)} />}
        </>
      );
    },
  },
  {
    id: 'demon',
    perk: 'heartOfDao',
    shown: (s) => demonsToAnswer(s).length > 0,
    Body: function Demon() {
      const game = useGame();
      const s = game.state;
      return (
        <>
          <Line>A demon you lost to is known now. Prepare an answer and it weighs a quarter less at its rematch.</Line>
          <div className="row wrap" style={{ gap: 8 }}>
            {demonsToAnswer(s).map((d) => (
              <Button key={d} onClick={() => game.prepareAnswer(d)}>
                Answer {DEMONS[d as DemonSource].name}
              </Button>
            ))}
          </div>
        </>
      );
    },
  },
  {
    id: 'workshop',
    perk: 'daoWorkshop',
    shown: (s) => !!workshopBinding(s),
    Body: function Workshop() {
      const game = useGame();
      const s = game.state;
      const w = workshopBinding(s)!;
      const level = s.daos[w.dao]?.level ?? 0;
      const options = (Object.keys(SKILLS) as SkillId[]).flatMap((k) => workshopDaos(s, k).map((d) => ({ id: `${d}:${k}`, text: `${DAOS[d].name} in ${SKILLS[k].name}` })));
      return (
        <>
          <Line>{`${DAOS[w.dao].name} in ${SKILLS[w.skill as SkillId]?.name ?? w.skill}: ${Math.round(level * WORKSHOP_PER_LEVEL * 100)}% less time a batch.`}</Line>
          <Pick label="Bind" value={`${w.dao}:${w.skill}`} options={options} onPick={(v) => { const [d, k] = v.split(':'); game.bindWorkshop(d as DaoId, k); }} />
        </>
      );
    },
  },
  // ── Body ──
  {
    id: 'mind',
    perk: 'mindOverFlesh',
    shown: () => true,
    Body: function Mind() {
      const game = useGame();
      const on = impNow(game.state).mindAuto !== false;
      return (
        <label className="row wrap text-sm" style={{ gap: 6 }}>
          <input type="checkbox" checked={on} onChange={(e) => game.setMindAuto(e.target.checked)} />
          <span>Raise the barrier by itself at 30% health: it spends a fifth of your Qi and takes two blows. Once a fight.</span>
        </label>
      );
    },
  },
  {
    id: 'spar',
    perk: 'rivalWorthKeeping',
    shown: (s) => sparPartners(s).length > 0,
    Body: function Spar() {
      const game = useGame();
      const s = game.state;
      return (
        <>
          <Line>At each realm’s first breakthrough you spar this rival, for a quarter of a level of your path.</Line>
          <Pick label="Sparring partner" value={sparPartner(s) ?? ''} options={sparPartners(s).map((id) => ({ id, text: RIVAL_BY_ID[id].name }))} onPick={(id) => game.markSparPartner(id)} />
        </>
      );
    },
  },
  {
    id: 'robe',
    perk: 'forgedBody',
    shown: (s) => !!impNow(s).forged,
    Body: function Robe() {
      const s = useGame().state;
      const f = impNow(s).forged!;
      return <Line>{`${ITEMS[f.item]?.name ?? f.item}: ${f.gains} of 3 strengthenings, ${f.sessions % 5} of 5 paid sessions toward the next.`}</Line>;
    },
  },
  // ── Crafts ──
  {
    id: 'notebook',
    perk: 'craftMemory',
    shown: (s) => !impNow(s).notebook,
    Body: function Notebook() {
      const game = useGame();
      const s = game.state;
      const n = impNow(s).notebook;
      return (
        <>
          <Line>The first profession you craft in opens the notebook: its first five recipes learn three times over. Pin another to open it there.</Line>
          <Pick label="Profession" value={n?.skill ?? prefsNow(s).notebook ?? ''} options={(Object.keys(SKILLS) as SkillId[]).filter((k) => SKILLS[k].kind !== 'gathering').map((k) => ({ id: k, text: SKILLS[k].name }))} onPick={(k) => game.chooseNotebook(k as SkillId)} />
        </>
      );
    },
  },
  {
    id: 'order',
    perk: 'gathererSoul',
    shown: () => true,
    Body: function Order() {
      const game = useGame();
      const s = game.state;
      const o = impNow(s).order;
      return (
        <>
          <Line>{o ? `${ITEMS[o.itemId].name}: every third gathering that yields it gives one more, until you hold ${o.want}.` : 'Name an ingredient and how many you want: every third gathering of it gives one more.'}</Line>
          <Pick label="Ingredient" value={o?.itemId ?? ''} options={orderOptions().filter((id) => (s.codex.items[id] ?? 0) > 0).map((id) => ({ id, text: ITEMS[id].name }))} onPick={(id) => game.setOrder(id, Math.max(o?.want ?? 0, 100))} />
        </>
      );
    },
  },
  {
    id: 'apprentice',
    perk: 'masterApprentice',
    shown: () => true,
    Body: function Apprentice() {
      const game = useGame();
      const s = game.state;
      const set = prefsNow(s).apprentice;
      const known = Object.values(SKILL_ACTIONS).filter((d) => !d.fishing && !apprenticeBlocker(s, d.id) && skillLevel(s, d.skill) >= d.level);
      return (
        <>
          <Line>{set ? `Your apprentice works at ${SKILL_ACTIONS[set]?.name ?? set} in the Puppet Workshop, at full speed.` : 'Set your apprentice to a gathering or recipe you could do yourself.'}</Line>
          <Why text={apprenticeBlocker(s, set ?? '') === 'Build the Puppet Workshop first.' ? 'Build the Puppet Workshop first.' : null} />
          <Pick label="Work at" value={set ?? ''} options={known.map((d) => ({ id: d.id, text: d.name }))} onPick={(id) => game.setApprentice(id)} />
        </>
      );
    },
  },
  // ── Fortune ──
  {
    id: 'fork',
    perk: 'innateLuck',
    shown: (s) => !!impNow(s).forkOffer,
    Body: function Fork() {
      const game = useGame();
      const offer = impNow(game.state).forkOffer!;
      return (
        <>
          <Line>Two roads lie open. Choose which comes to you; the other is gone.</Line>
          <div className="row wrap" style={{ gap: 8 }}>
            {offer.offers.map((id) => (
              <Button key={id} onClick={() => game.chooseFork(id)}>
                {OPPORTUNITY_BY_ID[id]?.icon} {OPPORTUNITY_BY_ID[id]?.title}
              </Button>
            ))}
          </div>
        </>
      );
    },
  },
  {
    id: 'appointment',
    perk: 'heavensFavor',
    shown: () => true,
    Body: function Appointment() {
      const game = useGame();
      const s = game.state;
      const family = impNow(s).fate?.family as FateFamily | undefined;
      const why = appointmentBlocker(s);
      if (family) return <Line>{`Your next encounter will be ${FATE_FAMILIES[family].text}.`}</Line>;
      return (
        <>
          <Line>Once a realm, choose what your next encounter will be.</Line>
          <div className="row wrap" style={{ gap: 8 }}>
            {(Object.keys(FATE_FAMILIES) as FateFamily[]).map((f) => (
              <Button key={f} onClick={() => game.makeAppointment(f)} disabled={!!why}>
                {FATE_FAMILIES[f].icon} {FATE_FAMILIES[f].name}
              </Button>
            ))}
          </div>
          <Why text={why} />
        </>
      );
    },
  },
  {
    id: 'bargain',
    perk: 'collectorsBargain',
    shown: (s) => bargains(s).length > 0,
    Body: function Bargain() {
      const game = useGame();
      const s = game.state;
      return (
        <>
          <Line>Three of one boss trophy for one of the same boss you have never had.</Line>
          <Pick label="Trade" value="" options={bargains(s).map((b) => ({ id: `${b.boss}|${b.give}|${b.get}`, text: `3× ${ITEMS[b.give].name} → ${ITEMS[b.get].name}` }))} onPick={(v) => { const [b, gv, gt] = v.split('|'); game.strikeBargain(b, gv, gt); }} />
        </>
      );
    },
  },
  {
    id: 'customer',
    perk: 'returningCustomer',
    shown: (s) => !!customerMerchant(s),
    Body: function Customer() {
      const game = useGame();
      const s = game.state;
      const id = customerMerchant(s)!;
      const c = { merchant: id };
      const held = c ? heldListing(s, merchantVisit(s, c.merchant)) : null;
      const here = c ? merchantsHere(s).find((w) => w.merchant.id === c.merchant) : undefined;
      const stall = here ? merchantStock(s, here.merchant, here.visit).filter((o) => !o.sold) : [];
      return (
        <>
          <Line>{`${MERCHANT_BY_ID[id].name}, the merchant you buy from most, will hold one listing for you.`}</Line>
          {held && c && (
            <div className="row wrap" style={{ gap: 8, alignItems: 'center' }}>
              <Line>{`Held for you: ${held.qty > 1 ? `${held.qty}× ` : ''}${ITEMS[held.itemId].name}, ${amount(held.price)} spirit stones.`}</Line>
              <Button onClick={() => game.buyHeld(c.merchant)} disabled={s.spiritStones < held.price}>Collect</Button>
            </div>
          )}
          {!held && c && here && stall.length > 0 && <Pick label="Hold at the stall" value="" options={stall.map((o) => ({ id: o.itemId, text: `${ITEMS[o.itemId].name}, ${amount(o.price)}` }))} onPick={(id) => game.holdListing(c.merchant, id)} />}
          {!held && c && !here && <Why text={`${MERCHANT_BY_ID[c.merchant].name} is not here. Meet them at a town to hold a listing.`} />}
        </>
      );
    },
  },
  // ── Life ──
  {
    id: 'retreat',
    perk: 'ageless',
    shown: (s) => retreatOffered(s),
    Body: function Retreat() {
      const game = useGame();
      const s = game.state;
      const cost = retreatCost(s.player.realm);
      return (
        <>
          <Line>{`Old age is at the door. A final retreat gives ${retreatYears(s.player.realm)} more years for ${amount(cost)} spirit stones, once.`}</Line>
          <div className="row wrap" style={{ gap: 8 }}>
            <Button onClick={() => game.answerRetreat(true)} disabled={s.spiritStones < cost}>Go into retreat</Button>
            <Button onClick={() => game.answerRetreat(false)}>Let this life end</Button>
          </div>
        </>
      );
    },
  },
  {
    id: 'manual',
    perk: 'rememberedManuals',
    shown: (s) => s.player.learnedManuals.length > 1,
    Body: function Manual() {
      const game = useGame();
      const s = game.state;
      const pick = s.legacy.carry?.picks.imp?.manual ?? '';
      return <Pick label="The next life takes up" value={pick} options={s.player.learnedManuals.filter((m) => MANUALS[m]).map((m) => ({ id: m, text: MANUALS[m].name }))} onPick={(id) => game.chooseForNext('manual', id)} />;
    },
  },
  {
    id: 'layout',
    perk: 'soulBoundAbode',
    shown: (s) => layoutNames(s).length > 0,
    Body: function Layout() {
      const game = useGame();
      const s = game.state;
      const pick = s.legacy.carry?.picks.imp?.layout ?? '';
      return <Pick label="The next life opens on the layout" value={pick} options={layoutNames(s).map((n) => ({ id: n, text: n }))} onPick={(id) => game.chooseForNext('layout', id)} />;
    },
  },
  {
    id: 'meridians',
    perk: 'pillTolerance',
    shown: (s) => !!impNow(s).meridians || meridianOptions(s).length > 0,
    Body: function Meridians() {
      const game = useGame();
      const s = game.state;
      const m = impNow(s).meridians;
      if (m && !meridianOptions(s).length) return <Line>{`${ITEMS[m.family]?.name ?? m.family}: its first dose ${m.realms.includes(s.player.realm) ? 'in this realm is taken' : 'in this realm leaves no toxicity'}.`}</Line>;
      return (
        <>
          <Line>{m ? `${ITEMS[m.family]?.name ?? m.family}: its first dose in each realm leaves no toxicity.` : 'The first pill you take becomes your familiar pill: its first dose in each realm leaves no toxicity.'}</Line>
          <Pick label="Familiar pill" value={familiarFamily(s) ?? ''} options={meridianOptions(s).map((id) => ({ id, text: ITEMS[id].name }))} onPick={(id) => game.chooseMeridians(id)} />
        </>
      );
    },
  },
  {
    id: 'inherit',
    perk: 'nameOnGate',
    shown: (s) => !!inheritableSect(s),
    Body: function Inherit() {
      const game = useGame();
      const s = game.state;
      const line = inheritableSect(s)!;
      const why = inheritBlocker(s);
      return (
        <>
          <Line>{`${line.name}, the sect you died leading, waits for you: its halls, grounds and disciples.`}</Line>
          <div className="row wrap" style={{ gap: 8, alignItems: 'center' }}>
            <Button onClick={() => game.inheritOwnSect()} disabled={!!why}>Take up {line.name}</Button>
            <Why text={why} />
          </div>
        </>
      );
    },
  },
  {
    id: 'rest',
    perk: 'incenseAcrossLifetimes',
    shown: (s) => restStopOpen(s),
    Body: function Rest() {
      const game = useGame();
      return (
        <>
          <Line>The place you went back to is a rest stop now. Once a realm:</Line>
          <div className="row wrap" style={{ gap: 8 }}>
            <Button onClick={() => game.useRestStop('wounds')}>Have your wounds tended</Button>
            <Button onClick={() => game.useRestStop('supply')}>Take supplies for the road</Button>
          </div>
        </>
      );
    },
  },
  {
    id: 'replant',
    perk: 'patientFields',
    shown: () => true,
    Body: function Replant() {
      const game = useGame();
      const on = !!impNow(game.state).replant;
      return (
        <label className="row wrap text-sm" style={{ gap: 6 }}>
          <input type="checkbox" checked={on} onChange={(e) => game.setReplant(e.target.checked)} />
          <span>While you cultivate or are secluded, harvest ripe fields and sow each again once from your own seed.</span>
        </label>
      );
    },
  },
  // ── Kept for the next life ──
  {
    id: 'bones',
    perk: 'smithsOwnBones',
    shown: (s) => bonesOptions(s).length > 1,
    Body: function Bones() {
      const game = useGame();
      const s = game.state;
      const kept = keptBodyChoice(s);
      return <Pick label="The next life keeps the body" value={kept?.id ?? ''} options={bonesOptions(s).map((b) => ({ id: b.id, text: `${ACQUIRED_BY_ID[b.id].name}, ${PHYSIQUE_STAGE_NAMES[b.stage]}` }))} onPick={(id) => game.chooseBones(id)} />;
    },
  },
  {
    id: 'chair',
    perk: 'emptyChair',
    shown: (s) => s.treasures.owned.filter((t) => TREASURE_BY_ID[t.defId]).length > 1,
    Body: function Chair() {
      const game = useGame();
      const s = game.state;
      const kept = chairTreasure(s);
      return <Pick label="The next life keeps the treasure" value={kept ? String(kept.uid) : ''} options={s.treasures.owned.filter((t) => TREASURE_BY_ID[t.defId]).map((t) => ({ id: String(t.uid), text: TREASURE_BY_ID[t.defId].name }))} onPick={(id) => game.pinChair(Number(id))} />;
    },
  },
  {
    id: 'seed',
    perk: 'lastGoodSeed',
    shown: (s) => seedOptions(s).length > 1,
    Body: function Seed() {
      const game = useGame();
      const s = game.state;
      return <Pick label="The vault keeps" value={vaultSeed(s) ?? ''} options={seedOptions(s).map((id) => ({ id, text: ITEMS[id]?.name ?? id }))} onPick={(id) => game.setAsideSeed(id)} />;
    },
  },
];
