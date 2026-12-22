import { ownedCarryPerks } from '../../engine/systems/carry';
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type FocusEvent } from 'react';
import { MASTER_DAOS_REVEAL, PERK_BY_ID, perkCost, TREE, TREE_BRANCHES, TREE_BY_PERK, treePosition, treeRadius, WISDOM_DAYS_PER_PCT, type PerkKind } from '../../data/legacy';
import { imprintsInvested, legacyModifierSources, perkBuyCheck, perkRank, visibleTree, wisdomOfAge } from '../../engine/systems/legacy';
import { imprintRoute, legacyTotals, masteryCost } from '../../engine/systems/legacyPlan';
import { Modal, ModifierList } from '../components';
import { describeModifier, fmt } from '../format';
import { useGame } from '../useGame';
// The next rank and the way to a node in the player's own numbers (the Foundations audit, 8 Dec 2026).
import { NextRankChange, PathToNode } from '../ImprintPath';
import { useMapZoom } from './useMapZoom';
import './world.css';

/**
 * The imprint tree (the owner's skill tree, 2026-10-23, after the Nioh board they showed, and the
 * advice they then had from ChatGPT): every legacy perk as a node on six branches round the soul,
 * each ending in a keystone, with confluences where two branches meet.
 *
 * A wide board mounted like the world map, zoomed and dragged the same way (the owner's ask): pick a
 * node and it opens in a sheet to read and engrave, with the way to it and on from it lit behind.
 * The soul in the middle sums up what you carry, and a branch can be picked out on its own.
 */

/**
 * The tree is one size on every screen (the owner's ask): this many pixels tall at its furthest out,
 * which keeps its closest nodes well apart. The board is a window onto it, so a small screen opens on
 * the soul with the outer nodes a drag away, rather than squeezing every node together.
 */
const TREE_PX = 1000;
/** How much wider than round the constellation is drawn. */
const SPREAD = 1.35;
/** How far in from that size the zoom goes. Only the distances grow; the nodes and words do not. */
const ZOOM_ROOM = 2.5;
/** From this width the picked node is read in a panel beside the board instead of a sheet over it. */
const INSPECTOR_FROM_PX = 980;
/** How long a fresh engraving's links are traced, once. */
const TRACE_MS = 1400;

const KIND_WORDS: Record<PerkKind, string> = {
  passive: 'Soul perk: works now, in this life and every one after',
  birth: 'Birth perk: shapes your next birth',
  carry: 'Carried perk: the next life answers to what you did in this one',
};

type NodeState = 'mastered' | 'owned' | 'open' | 'dear' | 'locked';

/** A gentle arc between two points, bowed away from the soul, so the board reads as a constellation. */
function arc(a: { x: number; y: number }, b: { x: number; y: number }): string {
  const mx = (a.x + b.x) / 2 - 0.5;
  const my = (a.y + b.y) / 2 - 0.5;
  const bow = 1.07;
  return `M${a.x * 1000},${a.y * 1000} Q${(0.5 + mx * bow) * 1000},${(0.5 + my * bow) * 1000} ${b.x * 1000},${b.y * 1000}`;
}

export function ImprintTree() {
  const game = useGame();
  const s = game.state;
  // A node kept hidden until enough is engraved (Master of the 3000 Daos) is left off the board.
  const tree = visibleTree(s);
  const firstOpen = tree.find((n) => perkBuyCheck(s, n.perk).ok)?.perk ?? tree[0].perk;
  const [picked, setPicked] = useState<string>(firstOpen);
  const [hovered, setHovered] = useState<string | null>(null);
  const [branch, setBranch] = useState<string | null>(null);
  const [sheet, setSheet] = useState(false);
  // What was last engraved here, and what it gave: its links traced once, the gain said in words.
  const [engravedNow, setEngravedNow] = useState<{ perk: string; text: string } | null>(null);
  // A route planned from a node's sheet (roadmap stage 39): drawn on the board, never bought for you.
  const [plan, setPlan] = useState<string | null>(null);
  const route = plan ? imprintRoute(s, plan) : null;
  const planned = new Set(route?.steps.map((x) => x.perk) ?? []);
  const [size, setSize] = useState({ w: 0, h: 0 });
  // Wide enough for the inspector beside the board (the 2026-11-14 tree review: comparing nodes
  // through a dialog each time was slow); narrower, the sheet opens over it as before.
  const section = useRef<HTMLElement | null>(null);
  const [roomy, setRoomy] = useState(false);
  useLayoutEffect(() => {
    const el = section.current;
    if (!el) return;
    const measure = () => setRoomy(el.clientWidth >= INSPECTOR_FROM_PX);
    measure();
    const seen = new ResizeObserver(measure);
    seen.observe(el);
    return () => seen.disconnect();
  }, []);
  // How far in the board must start for the tree to be its one size, and the shares of the board
  // that size comes to each way.
  const wide = TREE_PX * SPREAD;
  const fit = size.h ? Math.max(1, TREE_PX / size.h, wide / size.w) : 1;
  const kx = size.w ? wide / (size.w * fit) : 1;
  const ky = size.h ? TREE_PX / (size.h * fit) : 1;
  // Out past the one size to the whole tree at once (the review: a phone never saw the whole of it);
  // the nodes and words shrink with it there, and only there.
  const zoom = useMapZoom({ min: 1, max: fit * ZOOM_ROOM });
  useLayoutEffect(() => {
    const el = zoom.box.current;
    if (!el) return;
    const measure = () => setSize((was) => (was.w === el.clientWidth && was.h === el.clientHeight ? was : { w: el.clientWidth, h: el.clientHeight }));
    measure();
    const seen = new ResizeObserver(measure);
    seen.observe(el);
    return () => seen.disconnect();
  }, [zoom.box]);
  const { focus } = zoom;
  useLayoutEffect(() => focus(0.5, 0.5, fit), [focus, fit]);
  const place = (p: { x: number; y: number }) => ({ x: 0.5 + (p.x - 0.5) * kx, y: 0.5 + (p.y - 0.5) * ky });
  const centred = (z: number) => Math.abs(zoom.z - z) < 0.001 && Math.abs(zoom.ox - (0.5 - 0.5 / z)) < 0.001 && Math.abs(zoom.oy - (0.5 - 0.5 / z)) < 0.001;
  const whole = zoom.z <= 1.001;
  const shrink = Math.min(1, zoom.z / fit);
  const open = (perk: string) => {
    setPicked(perk);
    if (!roomy) setSheet(true);
  };
  const at = (perk: string) => place(treePosition(TREE_BY_PERK[perk]));
  // A branch picked out is also gone to: the board centres on it at the readable size.
  const showBranch = (id: string | null) => {
    setBranch(id);
    if (!id) return focus(0.5, 0.5, fit);
    const nodes = tree.filter((n) => n.branch === id).map((n) => at(n.perk));
    focus(nodes.reduce((a, p) => a + p.x, 0) / nodes.length, nodes.reduce((a, p) => a + p.y, 0) / nodes.length, fit);
  };
  const engrave = (perk: string) => {
    const def = PERK_BY_ID[perk];
    const before = perkRank(game.state, perk);
    game.buyPerk(perk);
    if (perkRank(game.state, perk) === before) return;
    const gain = def.perRank?.map((m) => describeModifier(m.key, m.value)).join(', ');
    setEngravedNow({ perk, text: `${def.name} engraved, rank ${before + 1}${gain ? `: ${gain}` : ''}.` });
  };
  useEffect(() => {
    if (!engravedNow) return;
    const t = setTimeout(() => setEngravedNow((e) => (e === engravedNow ? null : e)), TRACE_MS);
    return () => clearTimeout(t);
  }, [engravedNow]);

  const stateOf = (perk: string): NodeState => {
    const rank = perkRank(s, perk);
    const def = PERK_BY_ID[perk];
    if (rank >= def.maxRank) return 'mastered';
    if (rank > 0) return 'owned';
    const check = perkBuyCheck(s, perk);
    if (check.ok) return 'open';
    // Open by the tree, short only of imprints.
    return check.cost !== null ? 'dear' : 'locked';
  };
  const engraved = tree.filter((n) => perkRank(s, n.perk) > 0).length;
  // The way to the picked node, and only that: the cheapest parents it needs, not every node it could
  // grow from or everything that grows from it (the review: alternatives read as requirements).
  const pickedRoute = picked === 'soul' ? null : imprintRoute(s, picked);
  const lit = picked === 'soul' ? new Set<string>() : new Set([picked, ...(pickedRoute?.steps.map((x) => x.perk) ?? [])]);
  const inBranch = (perk: string) => !branch || TREE_BY_PERK[perk].branch === branch || TREE_BY_PERK[perk].from.some((f) => TREE_BY_PERK[f].branch === branch);
  const inspector =
    picked === 'soul' ? (
      <SoulDetail />
    ) : (
      <NodeDetail
        perk={picked}
        planned={plan === picked}
        onGo={setPicked}
        onEngrave={() => engrave(picked)}
        onPlan={(on) => {
          setPlan(on ? picked : null);
          if (on) setSheet(false);
        }}
      />
    );

  return (
    <section ref={section} className="panel col mb-4">
      <div className="spread wrap">
        <h2 className="h3">The Imprint Tree</h2>
        <span className="gold">
          {fmt(s.legacy.imprints)} Dao Imprints <span className="faint text-xs">· {engraved} of {tree.length} engraved</span>
        </span>
      </div>
      <div className="row wrap imprint-legend" role="group" aria-label="Go to one branch">
        <button type="button" className={`small ${branch === null ? 'active' : ''}`} aria-pressed={branch === null} onClick={() => showBranch(null)}>
          Every branch
        </button>
        {TREE_BRANCHES.map((b) => (
          <button key={b.id} type="button" className={`small ${branch === b.id ? 'active' : ''}`} aria-pressed={branch === b.id} onClick={() => showBranch(branch === b.id ? null : b.id)}>
            {b.name}
          </button>
        ))}
      </div>
      {route && plan && (
        <div className="spread wrap imprint-plan" role="status">
          <span className="text-sm">
            Planned: <strong>{PERK_BY_ID[plan].name}</strong>, {route.steps.length} {route.steps.length === 1 ? 'engraving' : 'engravings'} for{' '}
            <span className="gold">{fmt(route.cost)} imprints</span>
            {route.cost > s.legacy.imprints ? <span className="faint"> · {fmt(route.cost - s.legacy.imprints)} more to gather</span> : <span className="jade"> · you have enough</span>}
          </span>
          <button type="button" className="small" onClick={() => setPlan(null)}>
            Clear the plan
          </button>
        </div>
      )}
      <div className={roomy ? 'imprint-layout' : undefined}>
        <div className="map-mount">
          <span className="map-roller" aria-hidden="true" />
          <div className="map-silk imprint-wrap">
            <div ref={zoom.box} className={`imprint-board ${zoom.z > 1 ? 'zoomed' : ''} ${whole ? 'whole' : ''}`} role="group" aria-label="The imprint tree" {...zoom.handlers}>
              <div
                className="imprint-canvas"
                style={{ transform: `translate(${-zoom.ox * zoom.z * 100}%, ${-zoom.oy * zoom.z * 100}%) scale(${zoom.z})`, '--unzoom': 1 / zoom.z, '--shrink': shrink } as CSSProperties}
              >
                <svg viewBox="0 0 1000 1000" preserveAspectRatio="none" className="imprint-lines" aria-hidden="true" focusable="false">
                  {[1, 2, 3, 4, 5].map((ring) => (
                    <ellipse key={ring} cx={500} cy={500} rx={treeRadius(ring) * kx * 1000} ry={treeRadius(ring) * ky * 1000} className="imprint-ring" />
                  ))}
                  {tree.map((n) => {
                    const to = at(n.perk);
                    const froms = n.from.length ? n.from.map((f) => ({ id: f, p: at(f) })) : [{ id: 'soul', p: { x: 0.5, y: 0.5 } }];
                    return froms.map((f) => {
                      const fromHeld = f.id === 'soul' || perkRank(s, f.id) > 0;
                      const on = perkRank(s, n.perk) > 0 && fromHeld;
                      const path = lit.has(n.perk) && (f.id === 'soul' || lit.has(f.id) || fromHeld);
                      // Another parent the picked node could grow from instead: shown, but not as needed.
                      const alt = !path && lit.has(n.perk) && n.needs !== 'all' && !on;
                      const faded = !inBranch(n.perk);
                      const inPlan = planned.has(n.perk) && (f.id === 'soul' || planned.has(f.id) || perkRank(s, f.id) > 0);
                      const trace = engravedNow?.perk === n.perk && fromHeld;
                      return (
                        <path
                          key={`${f.id}-${n.perk}`}
                          d={arc(f.p, to)}
                          pathLength={trace ? 1 : undefined}
                          className={`imprint-link ${on ? 'lit' : ''} ${path ? 'path' : ''} ${alt ? 'alt' : ''} ${faded ? 'faded' : ''} ${inPlan ? 'planned' : ''} ${trace ? 'trace' : ''}`}
                        />
                      );
                    });
                  })}
                </svg>
                <button type="button" className={`imprint-soul ${picked === 'soul' ? 'picked' : ''}`} aria-label={`Your soul: what you carry${perkRank(s, 'masterOfDaos') === 0 && imprintsInvested(s) < MASTER_DAOS_REVEAL ? `. Something stirs at ${fmt(MASTER_DAOS_REVEAL)} imprints invested (${fmt(imprintsInvested(s))}/${fmt(MASTER_DAOS_REVEAL)})` : ''}`} aria-pressed={picked === 'soul'} onClick={() => open('soul')}>
                  <span className="han" aria-hidden="true">
                    魂
                  </span>
                </button>
                {TREE_BRANCHES.map((b) => {
                  // Beside the branch's keystone, not over it: a little round from the branch's line.
                  const r = treeRadius(5.4);
                  const a = ((b.angle + 17) * Math.PI) / 180;
                  const { x, y } = place({ x: 0.5 + Math.cos(a) * r, y: 0.5 + Math.sin(a) * r });
                  return (
                    <span key={b.id} className={`imprint-branch ${branch && branch !== b.id ? 'faded' : ''}`} style={{ left: `${x * 100}%`, top: `${y * 100}%` }} aria-hidden="true">
                      {b.name}
                    </span>
                  );
                })}
                {tree.map((n) => {
                  const def = PERK_BY_ID[n.perk];
                  const rank = perkRank(s, n.perk);
                  const st = stateOf(n.perk);
                  const p = at(n.perk);
                  // An engraved node whose next rank you can afford now, marked on the board itself.
                  const raise = st === 'owned' && perkBuyCheck(s, n.perk).ok;
                  return (
                    <button
                      key={n.perk}
                      type="button"
                      className={`imprint-node ${st} ${def.kind} ${n.tier ?? ''} ${picked === n.perk ? 'picked' : ''} ${lit.has(n.perk) ? 'on-path' : ''} ${planned.has(n.perk) ? 'planned' : ''} ${raise ? 'can-raise' : ''} ${engravedNow?.perk === n.perk ? 'just-engraved' : ''} ${inBranch(n.perk) ? '' : 'faded'}`}
                      style={{ left: `${p.x * 100}%`, top: `${p.y * 100}%` }}
                      aria-pressed={picked === n.perk}
                      aria-label={`${def.name}, rank ${rank} of ${def.maxRank}${st === 'locked' ? ', not open yet' : st === 'dear' ? ', open, but you have too few imprints' : st === 'open' ? ', open to engrave' : raise ? ', next rank affordable' : ''}`}
                      onClick={() => open(n.perk)}
                      onPointerEnter={() => setHovered(n.perk)}
                      onPointerLeave={() => setHovered((h) => (h === n.perk ? null : h))}
                      onFocus={(e: FocusEvent<HTMLElement>) => {
                        setHovered(n.perk);
                        // Reached by the keyboard: the board goes to it, for it may be outside the window.
                        if (e.currentTarget.matches(':focus-visible')) zoom.focus(p.x, p.y, Math.max(zoom.z, fit));
                      }}
                      onBlur={() => setHovered((h) => (h === n.perk ? null : h))}
                    >
                      <span className="imprint-icon" aria-hidden="true">
                        {def.icon}
                      </span>
                      {rank > 0 && (
                        <span className="imprint-rank" aria-hidden="true">
                          {rank}/{def.maxRank}
                        </span>
                      )}
                    </button>
                  );
                })}
                {hovered && <HoverLabel perk={hovered} state={stateOf(hovered)} at={at(hovered)} view={zoom} />}
              </div>
            </div>
            <div className="wm-zoom imprint-zoom" role="group" aria-label="Zoom the tree">
              <button type="button" className="small" onClick={zoom.zoomIn} disabled={zoom.z >= fit * ZOOM_ROOM} aria-label="Zoom in">
                +
              </button>
              <button type="button" className="small" onClick={zoom.zoomOut} disabled={whole} aria-label="Zoom out">
                −
              </button>
              <button type="button" className="small" onClick={() => focus(0.5, 0.5, 1)} disabled={whole} aria-label="See the whole tree">
                ◎
              </button>
              <button type="button" className="small" onClick={() => focus(0.5, 0.5, fit)} disabled={centred(fit)} aria-label="Back to the soul">
                ⤢
              </button>
            </div>
          </div>
          <span className="map-roller" aria-hidden="true" />
        </div>
        {roomy && (
          <aside className="panel col imprint-inspector" aria-label={picked === 'soul' ? 'Your soul' : PERK_BY_ID[picked].name}>
            <h3 className="h4 imprint-inspector-title">{picked === 'soul' ? 'Your soul' : PERK_BY_ID[picked].name}</h3>
            {inspector}
          </aside>
        )}
      </div>
      {engravedNow && (
        <span className="jade text-sm" role="status">
          {engravedNow.text}
        </span>
      )}
      <div className="row wrap imprint-key faint text-xs" aria-label="What the nodes mean">
        <span>
          <span className="key-dot round" /> Soul perk, works now
        </span>
        <span>
          <span className="key-dot square" /> Birth perk, at your next birth
        </span>
        <span>
          <span className="key-dot leaf" /> Carried perk, from what you did
        </span>
        <span>
          <span className="key-dot keystone" /> Keystone
        </span>
        <span>
          <span className="key-dot open" /> Open
        </span>
        <span>
          <span className="key-dot owned" /> Engraved
        </span>
        <span>
          <span className="key-dot raise" /> Next rank affordable
        </span>
        <span>
          <span className="key-dot mastered" /> Mastered
        </span>
      </div>
      {sheet && !roomy && (
        <Modal title={picked === 'soul' ? 'Your soul' : PERK_BY_ID[picked].name} onClose={() => setSheet(false)}>
          {inspector}
        </Modal>
      )}
    </section>
  );
}

/**
 * A node's name and what stands in its way, beside it while pointed at or focused. Kept inside the
 * board: near its top it sits below the node, and near either side it leans inward.
 */
function HoverLabel({ perk, state, at: p, view }: { perk: string; state: NodeState; at: { x: number; y: number }; view: { z: number; ox: number; oy: number } }) {
  const s = useGame().state;
  const def = PERK_BY_ID[perk];
  const check = perkBuyCheck(s, perk);
  const rank = perkRank(s, perk);
  const word =
    state === 'mastered'
      ? 'Mastered'
      : state === 'owned'
        ? `Rank ${rank} of ${def.maxRank} · next ${fmt(perkCost(def, rank))} imprints${check.ok ? ', affordable' : ''}`
        : state === 'open'
          ? `Open · ${fmt(perkCost(def, 0))} imprints`
          : state === 'dear'
            ? `${fmt(perkCost(def, 0))} imprints, more than you have`
            : (check.reason ?? 'Not open yet');
  // Where the node sits in the window now, 0 to 1 across.
  const wx = (p.x - view.ox) * view.z;
  const wy = (p.y - view.oy) * view.z;
  const side = `${wy < 0.18 ? 'below' : ''} ${wx < 0.15 ? 'lean-right' : wx > 0.85 ? 'lean-left' : ''}`;
  return (
    <span className={`imprint-hover ${side}`} role="tooltip" style={{ left: `${p.x * 100}%`, top: `${p.y * 100}%` }}>
      <strong>{def.name}</strong>
      <span className="faint">{word}</span>
    </span>
  );
}

/** The picked node, read and engraved: the panel beside the board. */
function NodeDetail({ perk, planned, onPlan, onGo, onEngrave }: { perk: string; planned: boolean; onPlan: (on: boolean) => void; onGo: (perk: string) => void; onEngrave: () => void }) {
  const s = useGame().state;
  const def = PERK_BY_ID[perk];
  const node = TREE_BY_PERK[perk];
  const rank = perkRank(s, perk);
  const check = perkBuyCheck(s, perk);
  const maxed = rank >= def.maxRank;
  const branch = TREE_BRANCHES.find((b) => b.id === node.branch)!;
  const kind = node.tier === 'keystone' ? 'Keystone' : node.tier === 'confluence' ? 'Confluence' : branch.name;
  return (
    <div className="imprint-detail col">
      <span className="text-2xl" aria-hidden="true">
        {def.icon}
      </span>
      <span className="faint text-xs">
        {kind} · {KIND_WORDS[def.kind]}
      </span>
      <span className="tag" style={{ alignSelf: 'flex-start' }}>
        Rank {rank} / {def.maxRank}
      </span>
      <span className="text-sm">{def.description}</span>
      {def.id === 'longLife' && <WisdomNow rank={rank} />}
      {/* the Foundations audit, 8 Dec 2026: what the next rank changes for you, and the way's full price. */}
      <NextRankChange perk={perk} />
      <PathToNode perk={perk} />
      {def.perRank && (
        <div className="col" style={{ gap: 2 }}>
          {rank > 0 && (
            <>
              <span className="faint text-xs">Now</span>
              <ModifierList modifiers={def.perRank.map((m) => ({ key: m.key, value: m.value * rank }))} />
            </>
          )}
          {!maxed && (
            <>
              <span className="faint text-xs">{rank > 0 ? 'At the next rank' : 'At rank 1'}</span>
              <ModifierList modifiers={def.perRank.map((m) => ({ key: m.key, value: m.value * (rank + 1) }))} />
            </>
          )}
        </div>
      )}
      {/* A path through the tree in words (the UI review, 2026-12-09): each node it grows from,
          and each that grows from it, picks that node as a press on the board would. */}
      {node.from.length > 0 && (
        <span className="faint text-xs row wrap" style={{ gap: 4 }}>
          Grows from{' '}
          {node.from.map((f, i) => (
            <span key={f}>
              {i > 0 && (node.needs === 'all' ? 'and ' : 'or ')}
              <button type="button" className="link-button" onClick={() => onGo(f)}>
                {PERK_BY_ID[f].name}
              </button>
            </span>
          ))}
          {node.needs === 'all' && node.from.length > 1 ? ', both' : ''}.
        </span>
      )}
      {visibleTree(s).some((n) => n.from.includes(perk)) && (
        <span className="faint text-xs row wrap" style={{ gap: 4 }}>
          Leads to{' '}
          {visibleTree(s).filter((n) => n.from.includes(perk)).map((n, i, all) => (
            <span key={n.perk}>
              <button type="button" className="link-button" onClick={() => onGo(n.perk)}>
                {PERK_BY_ID[n.perk].name}
              </button>
              {i < all.length - 1 ? ',' : '.'}
            </span>
          ))}
        </span>
      )}
      <button className={check.ok ? 'primary' : ''} disabled={!check.ok} onClick={onEngrave}>
        {maxed ? 'Mastered' : `Engrave for ${fmt(perkCost(def, rank))} imprints`}
      </button>
      {!maxed && check.ok && <span className="faint text-xs">Leaves you {fmt(s.legacy.imprints - perkCost(def, rank))} of your {fmt(s.legacy.imprints)} imprints.</span>}
      {!check.ok && !maxed && <span className="faint text-xs">{check.reason}</span>}
      <RoutePlan perk={perk} planned={planned} onPlan={onPlan} />
    </div>
  );
}

/**
 * The way to this node's next rank (roadmap stage 39, review topic 27): each engraving it needs
 * first, nearest the soul first, with the cost of each and in all, and what mastering it costs. A
 * plan only: Show it on the tree draws it, and nothing is engraved until you engrave it.
 */
function RoutePlan({ perk, planned, onPlan }: { perk: string; planned: boolean; onPlan: (on: boolean) => void }) {
  const s = useGame().state;
  const def = PERK_BY_ID[perk];
  const route = imprintRoute(s, perk);
  if (!route) return null;
  const rank = perkRank(s, perk);
  const master = masteryCost(s, perk);
  const short = route.cost - s.legacy.imprints;
  return (
    <div className="col stack-1 imprint-route">
      <span className="faint text-xs">{rank > 0 ? 'The next rank' : route.steps.length > 1 ? 'The way here, cheapest first, nearest the soul first' : 'Open now'}</span>
      {route.steps.length > 1 && (
        <ol className="text-sm imprint-steps">
          {route.steps.map((x) => (
            <li key={x.perk}>
              {PERK_BY_ID[x.perk].name} <span className="faint">· {fmt(x.cost)}</span>
            </li>
          ))}
        </ol>
      )}
      <span className="text-sm">
        <span className="gold">{fmt(route.cost)} imprints</span>
        {short > 0 ? <span className="faint"> · {fmt(short)} more than you have</span> : <span className="jade"> · you have enough</span>}
      </span>
      {def.maxRank > 1 && master !== route.cost && (
        <span className="faint text-xs">
          Every rank from here to {def.maxRank}: {fmt(master)} imprints for this node alone.
        </span>
      )}
      {route.steps.length > 1 && (
        <button type="button" className="small" style={{ alignSelf: 'flex-start' }} aria-pressed={planned} onClick={() => onPlan(!planned)}>
          {planned ? 'Clear the plan' : 'Show the way on the tree'}
        </button>
      )}
    </div>
  );
}

/**
 * The soul in the middle: what you have engraved, which every life keeps, set apart from what else
 * your past lives give now: the wheel's turnings, and this life's Echo and Vow (the 2026-11-14 tree
 * review: it summed all of them under "soul perks"). Layers multiply as they do in the game
 * (legacyPlan.ts, legacyTotals; review F30).
 */
function SoulDetail() {
  const s = useGame().state;
  const r = (n: number) => Math.round(n * 10) / 10;
  const engraved = legacyTotals(s, (k) => k === 'engraved');
  const others = legacyModifierSources(s).filter((x) => x.kind !== 'engraved');
  const all = legacyTotals(s);
  const births = TREE.filter((n) => PERK_BY_ID[n.perk].kind === 'birth' && perkRank(s, n.perk) > 0).map((n) => PERK_BY_ID[n.perk]);
  const carried = ownedCarryPerks(s).map((id) => PERK_BY_ID[id]);
  const when: Record<string, string> = { wheel: 'from lives already lived, in every life after', echo: 'this life only, chosen at its birth', vow: 'this life only, sworn at its birth' };
  return (
    <div className="imprint-detail col">
      <span className="faint text-xs">
        Life {s.legacy.lives + 1} · {fmt(s.legacy.imprints)} imprints to spend · {fmt(s.legacy.totalImprints)} earned in all
      </span>
      <span className="text-sm">Engraved in your soul, kept every life</span>
      {engraved.length ? <ModifierList modifiers={engraved.map((t) => ({ key: t.key, value: r(t.value) }))} /> : <span className="faint text-xs">Nothing engraved yet. Start beside the soul, on any branch.</span>}
      <MasterStirs />
      {births.length > 0 && <span className="faint text-xs">At your next birth: {births.map((b) => `${b.name} ${perkRank(s, b.id)}`).join(', ')}.</span>}
      {carried.length > 0 && <span className="faint text-xs">Carried from what you do: {carried.map((c) => c.name).join(', ')}.</span>}
      {others.length > 0 && (
        <>
          <span className="text-sm">Also from your past lives, not engraved</span>
          {others.map((o) => (
            <div key={o.source} className="col" style={{ gap: 2 }}>
              <span className="text-xs">
                {o.source} <span className="faint">· {when[o.kind]}</span>
              </span>
              <ModifierList modifiers={o.modifiers} />
            </div>
          ))}
          <span className="faint text-xs">Together with what is engraved, as the game applies them:</span>
          <ModifierList modifiers={all.map((t) => ({ key: t.key, value: r(t.value) }))} />
          {all
            .filter((t) => t.layers.length > 1)
            .map((t) => (
              <span key={t.key} className="faint text-xs">
                {describeModifier(t.key, r(t.value)).split(' ').slice(1).join(' ')}: {t.layers.map((l) => `${l.name} +${r(l.pct)}%`).join(' × ')}, which multiply.
              </span>
            ))}
        </>
      )}
    </div>
  );
}

/**
 * Master of the 3000 Daos is off the board until enough is engraved (data/legacy.ts, hiddenUntil): the
 * soul hints at it, with how far you are, and says when it has shown itself.
 */
function MasterStirs() {
  const s = useGame().state;
  const invested = imprintsInvested(s);
  if (perkRank(s, 'masterOfDaos') > 0) return null;
  if (invested >= MASTER_DAOS_REVEAL) return <span className="gold text-xs">Something has stirred beside your soul: a node waits between the Dao and Body branches.</span>;
  return (
    <span className="text-xs">
      Something stirs once {fmt(MASTER_DAOS_REVEAL)} imprints are invested ({fmt(invested)}/{fmt(MASTER_DAOS_REVEAL)}).
    </span>
  );
}

/** What Wisdom of Age gives now, and how far this life has to go to its ceiling. */
function WisdomNow({ rank }: { rank: number }) {
  const game = useGame();
  const w = wisdomOfAge(game.state);
  const days = Math.floor(w.days);
  const each = Math.round(w.pctPerRank * 10) / 10;
  return (
    <span className="faint text-xs">
      This life is {days} {days === 1 ? 'day' : 'days'} old: +{each}% a rank
      {rank > 0 ? `, +${w.pct}% cultivation and skill XP now` : ''}
      {each < w.capPerRank ? `. Full (+${w.capPerRank}% a rank) at ${w.capPerRank * WISDOM_DAYS_PER_PCT} days.` : ', its full share.'}
    </span>
  );
}
