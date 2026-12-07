// The choices the Imprint rework's nodes ask of you (engine/systems/imprint*.ts), on the Legacy page
// beside what you carry forward. Only nodes engraved, and only those with something to choose or use
// now, are shown; each says what it does in a line and offers the choice.

import type { ReactNode } from 'react';
import { DAOS, type DaoId } from '../../data/daos';
import { DEMONS, type DemonSource } from '../../data/heartDemon';
import { FATE_FAMILIES, WORKSHOP_DAOS, type FateFamily } from '../../data/imprints';
import { ITEMS } from '../../data/items';
import { PERK_BY_ID } from '../../data/legacy';
import { MANUALS } from '../../data/manuals';
import { MERCHANT_BY_ID } from '../../data/merchants';
import { OPPORTUNITY_BY_ID } from '../../data/opportunities';
import { RIVAL_BY_ID } from '../../data/rivals';
import { SKILL_ACTIONS, SKILLS } from '../../data/skills';
import { ACQUIRED_BY_ID } from '../../data/physiques';
import type { SkillId } from '../../data/types';
import { amount } from '../../engine/numText';
import { furnaceBlocker } from '../../engine/systems/cultivation';
import { awakeDaos, demonsToAnswer, questionNow, truthToChoose } from '../../engine/systems/imprintDao';
import { masterworkBlocker, masterworkOutput, orderOptions, signatureOptions } from '../../engine/systems/imprintCraft';
import { appointmentBlocker, recallOptions } from '../../engine/systems/imprintFortune';
import { layoutNames, meridianOptions, privilegeOpen, restStopOpen, retreatCost, retreatOffered, retreatYears } from '../../engine/systems/imprintLife';
import {
  apprenticeBlocker, bargains, customerOptions, heirloomOptions, heldListing, salvageOptions, shapeOptions, sparBlocker, sparPartners, spareBlocker, workshopDaos,
} from '../../engine/systems/imprintExtras';
import { impNow, owns } from '../../engine/systems/imprints';
import { merchantsHere, merchantStock, merchantVisit } from '../../engine/systems/merchants';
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
      const s = game.state;
      const why = furnaceBlocker(s);
      const armed = !!impNow(s).furnaceArmed;
      return (
        <>
          <Line>If your next breakthrough roll fails, a full Overflowing Dantian bank burns for a second roll at the same odds. Once a realm.</Line>
          <div className="row wrap" style={{ gap: 8, alignItems: 'center' }}>
            <Button onClick={() => game.armFurnace(!armed)} disabled={!armed && !!why}>
              {armed ? 'Disarm' : 'Arm the furnace'}
            </Button>
            {!armed && <Why text={why} />}
          </div>
        </>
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
      const way = impNow(s).dawn ?? 'progress';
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
  {
    id: 'spare',
    perk: 'sparePill',
    shown: () => true,
    Body: function Spare() {
      const game = useGame();
      const s = game.state;
      const armed = !!impNow(s).spareArmed;
      const why = spareBlocker(s);
      return (
        <>
          <Line>Armed, a breakthrough that would have held without its pills gives one of them back.</Line>
          <div className="row wrap" style={{ gap: 8, alignItems: 'center' }}>
            <Button onClick={() => game.armSpare(!armed)} disabled={!armed && !!why}>
              {armed ? 'Disarm' : 'Arm for the next breakthrough'}
            </Button>
            {!armed && <Why text={why} />}
          </div>
        </>
      );
    },
  },
  // ── Dao ──
  {
    id: 'question',
    perk: 'daoMemory',
    shown: (s) => awakeDaos(s).length > 0,
    Body: function Question() {
      const game = useGame();
      const s = game.state;
      const q = questionNow(s);
      return (
        <>
          <Line>
            {q
              ? `${DAOS[q.dao].name}: ${q.left} doubled insight${q.left === 1 ? '' : 's'} left in this realm.${q.next ? ` From the next realm: ${DAOS[q.next].name}.` : ''}`
              : 'Ask of an awake Dao: its first three genuine insights in each realm count twice.'}
          </Line>
          <Pick label="Ask of" value={q?.next ?? q?.dao ?? ''} options={daoOptions(s)} onPick={(id) => game.askQuestion(id as DaoId)} />
        </>
      );
    },
  },
  {
    id: 'truth',
    perk: 'qiAndTruth',
    shown: (s) => truthToChoose(s) || (impNow(s).truth?.realm === s.player.realm && (impNow(s).truth?.left ?? 0) > 0),
    Body: function Truth() {
      const game = useGame();
      const s = game.state;
      const t = impNow(s).truth;
      if (t && t.realm === s.player.realm) return <Line>{`${DAOS[t.dao].name}: ${t.left} doubled insight${t.left === 1 ? '' : 's'} left.`}</Line>;
      return (
        <>
          <Line>Name an awake Dao: its next three genuine insights in this realm count twice.</Line>
          <Pick label="Dao" value="" options={daoOptions(s)} onPick={(id) => game.chooseTruth(id as DaoId)} />
        </>
      );
    },
  },
  {
    id: 'bound',
    perk: 'enlightenedSoul',
    shown: (s) => awakeDaos(s).length >= 2 || !!impNow(s).bound,
    Body: function Bound() {
      const game = useGame();
      const s = game.state;
      const b = impNow(s).bound;
      if (b) return <Line>{`${DAOS[b[0]].name} → ${DAOS[b[1]].name}: a quarter of each genuine insight into the first goes to the second, for this life.`}</Line>;
      return <BindPair />;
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
    shown: (s) => !!impNow(s).workshop || Object.keys(WORKSHOP_DAOS).some((d) => (s.daos[d as DaoId]?.level ?? 0) >= 1),
    Body: function Workshop() {
      const game = useGame();
      const s = game.state;
      const w = impNow(s).workshop;
      if (w) return <Line>{`${DAOS[w.dao].name} is bound to ${SKILLS[w.skill as SkillId]?.name ?? w.skill}: ${w.realm === s.player.realm ? 10 - w.count : 10} crafts left to teach it in this realm.`}</Line>;
      const options = (Object.keys(SKILLS) as SkillId[]).flatMap((k) => workshopDaos(s, k).map((d) => ({ id: `${d}:${k}`, text: `${DAOS[d].name} in ${SKILLS[k].name}` })));
      return (
        <>
          <Line>Bind an awake elemental Dao to a craft that suits it, for this life.</Line>
          <Pick label="Bind" value="" options={options} onPick={(v) => { const [d, k] = v.split(':'); game.bindWorkshop(d as DaoId, k); }} />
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
    id: 'shape',
    perk: 'bodyRemembers',
    shown: (s) => !!impNow(s).shape || shapeOptions(s).length > 0,
    Body: function Shape() {
      const game = useGame();
      const s = game.state;
      const sh = impNow(s).shape;
      if (sh) return <Line>{`${ACQUIRED_BY_ID[sh.body]?.name ?? sh.body}: ${sh.key} counts a grade early.`}</Line>;
      return (
        <>
          <Line>A body a life before finished: choose one of its gifts to count a grade early while you rebuild it.</Line>
          <Pick label="Gift" value="" options={shapeOptions(s).map((o) => ({ id: `${o.body}:${o.key}`, text: `${ACQUIRED_BY_ID[o.body].name}: ${o.key}` }))} onPick={(v) => { const [b, k] = v.split(':'); game.chooseShape(b, k); }} />
        </>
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
      const partner = impNow(s).sparring?.rival ?? '';
      const why = sparBlocker(s);
      return (
        <>
          <Pick label="Sparring partner" value={partner} options={sparPartners(s).map((id) => ({ id, text: RIVAL_BY_ID[id].name }))} onPick={(id) => game.markSparPartner(id)} />
          <div className="row wrap" style={{ gap: 8, alignItems: 'center' }}>
            <Button onClick={() => game.spar()} disabled={!!why}>Spar</Button>
            <Why text={why} />
          </div>
        </>
      );
    },
  },
  {
    id: 'robe',
    perk: 'forgedBody',
    shown: (s) => !!s.equipment.robe,
    Body: function Robe() {
      const game = useGame();
      const s = game.state;
      const f = impNow(s).forged;
      const robe = s.equipment.robe;
      return (
        <>
          <Line>{f ? `${ITEMS[f.item]?.name ?? f.item}: ${f.gains} of 3 strengthenings, ${f.sessions % 5} of 5 paid sessions toward the next.` : 'Bind the robe you wear: every fifth paid tempering session in it strengthens it.'}</Line>
          {robe && f?.item !== robe && <Button onClick={() => game.bindRobe()}>Bind {ITEMS[robe]?.name ?? robe}</Button>}
        </>
      );
    },
  },
  // ── Crafts ──
  {
    id: 'notebook',
    perk: 'craftMemory',
    shown: (s) => !(impNow(s).notebook?.recipes.length),
    Body: function Notebook() {
      const game = useGame();
      const s = game.state;
      const n = impNow(s).notebook;
      return (
        <>
          <Line>Name a profession: the first five recipes you make in it this life learn three times over.</Line>
          <Pick label="Profession" value={n?.skill ?? ''} options={(Object.keys(SKILLS) as SkillId[]).filter((k) => SKILLS[k].kind !== 'gathering').map((k) => ({ id: k, text: SKILLS[k].name }))} onPick={(k) => game.chooseNotebook(k as SkillId)} />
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
    id: 'masterwork',
    perk: 'grandmasterLegacy',
    shown: (s) => signatureOptions(s).length > 0,
    Body: function Masterwork() {
      const game = useGame();
      const s = game.state;
      const sig = impNow(s).signature;
      const why = masterworkBlocker(s);
      const out = masterworkOutput(s);
      return (
        <>
          <Pick label="Signature recipe" value={sig?.recipe ?? ''} options={signatureOptions(s).map((d) => ({ id: d.id, text: d.name }))} onPick={(id) => game.chooseSignature(id)} />
          {sig && (
            <div className="row wrap" style={{ gap: 8, alignItems: 'center' }}>
              <Button onClick={() => game.makeMasterwork()} disabled={!!why}>
                Make {out ? ITEMS[out]?.name : 'the masterwork'} (two batches’ ingredients)
              </Button>
              <Why text={why} />
            </div>
          )}
        </>
      );
    },
  },
  {
    id: 'salvage',
    perk: 'salvagePrototype',
    shown: (s) => salvageOptions(s).length > 0,
    Body: function Salvage() {
      const game = useGame();
      const s = game.state;
      return (
        <>
          <Line>Take a lowest-grade piece apart, once a realm: its ordinary ingredients come back.</Line>
          <Pick label="Piece" value="" options={salvageOptions(s).map((id) => ({ id, text: ITEMS[id].name }))} onPick={(id) => game.salvage(id)} />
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
      const a = impNow(s).apprentice;
      if (a) return <Line>{`Your apprentice is making ${SKILL_ACTIONS[a.recipe]?.name ?? a.recipe}: ${a.left} batch${a.left === 1 ? '' : 'es'} to go.`}</Line>;
      const known = Object.values(SKILL_ACTIONS).filter((d) => d.inputs.length && SKILLS[d.skill].kind !== 'gathering' && (s.skills[d.skill]?.comprehension[d.id] ?? 0) > 0);
      return (
        <>
          <Line>Set an apprentice to a recipe you have made: five batches, their ingredients set aside now, made at the ordinary pace.</Line>
          <Pick label="Recipe" value="" options={known.map((d) => ({ id: d.id, text: `${d.name}${apprenticeBlocker(s, d.id) ? ' (not now)' : ''}` }))} onPick={(id) => game.setApprentice(id)} />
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
    id: 'recall',
    perk: 'roadNotTaken',
    shown: (s) => recallOptions(s).length > 0,
    Body: function Recall() {
      const game = useGame();
      const s = game.state;
      return (
        <>
          <Line>Go back for an encounter you let pass, once this life. It will not also go to the next.</Line>
          <Pick label="Call back" value="" options={recallOptions(s).map((id) => ({ id, text: OPPORTUNITY_BY_ID[id].title }))} onPick={(id) => game.recallRoad(id)} />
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
    shown: (s) => customerOptions(s).length > 0,
    Body: function Customer() {
      const game = useGame();
      const s = game.state;
      const c = impNow(s).customer;
      const held = c ? heldListing(s, merchantVisit(s, c.merchant)) : null;
      const here = c ? merchantsHere(s).find((w) => w.merchant.id === c.merchant) : undefined;
      const stall = here ? merchantStock(s, here.merchant, here.visit).filter((o) => !o.sold) : [];
      return (
        <>
          <Pick label="Merchant" value={c?.merchant ?? ''} options={customerOptions(s).map((id) => ({ id, text: MERCHANT_BY_ID[id].name }))} onPick={(id) => game.chooseCustomer(id)} />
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
      if (m) return <Line>{`${ITEMS[m.family]?.name ?? m.family}: its first dose ${m.realms.includes(s.player.realm) ? 'in this realm is taken' : 'in this realm leaves no toxicity'}.`}</Line>;
      return (
        <>
          <Line>Choose a familiar pill, once a life: its first dose in each realm leaves no toxicity.</Line>
          <Pick label="Pill" value="" options={meridianOptions(s).map((id) => ({ id, text: ITEMS[id].name }))} onPick={(id) => game.chooseMeridians(id)} />
        </>
      );
    },
  },
  {
    id: 'privilege',
    perk: 'nameOnGate',
    shown: (s) => privilegeOpen(s),
    Body: function Privilege() {
      const game = useGame();
      return (
        <>
          <Line>Your old sect remembers you. Choose what it gives back until you rise past an Elder again.</Line>
          <div className="row wrap" style={{ gap: 8 }}>
            <Button onClick={() => game.choosePrivilege('hall')}>The training hall (an Elder’s sect bonuses)</Button>
            <Button onClick={() => game.choosePrivilege('commission')}>An old commission (the next rank’s stipend)</Button>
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
  {
    id: 'heirloom',
    perk: 'heirloomChest',
    shown: (s) => heirloomOptions(s).length > 0,
    Body: function Heirloom() {
      const game = useGame();
      const s = game.state;
      const pick = s.legacy.carry?.picks.imp?.heirloom ?? '';
      return <Pick label="Seal for the next life" value={pick} options={heirloomOptions(s).map((id) => ({ id, text: ITEMS[id].name }))} onPick={(id) => game.sealHeirloom(id)} />;
    },
  },
];

/** Enlightened Soul: two awake Daos, the first feeding the second. */
function BindPair() {
  const game = useGame();
  const s = game.state;
  const options = daoOptions(s);
  const pairs = options.flatMap((a) => options.filter((b) => b.id !== a.id).map((b) => ({ id: `${a.id}:${b.id}`, text: `${a.text} → ${b.text}` })));
  return (
    <>
      <Line>Bind two awake Daos for this life: a quarter of each genuine insight into the first goes to the second.</Line>
      <Pick label="Bind" value="" options={pairs} onPick={(v) => { const [a, b] = v.split(':'); game.bindDaos(a as DaoId, b as DaoId); }} />
    </>
  );
}
