import { PROPERTIES, REFINED_BY_ID } from '../../data/refined';
import { CANOPY_PCT, DEEP_ROOTED_STAGE, FERTILISERS, GARDEN_TOP_FROM, ROOT_HERB_HELD, SOULSHADE_STAGE, TREE_STAGES, WORLDROOT_SPECS, WORLDROOT_STAGE } from '../../data/garden';
import { bestFertiliser, fertiliserName, fertiliserYield, gardenFull, gardenTopYield, treeGrowth, treePlanted, treeStage, canopyShade, rootCrop, rootHarvestQty, rootHerbBlocker, worldrootBlocker, worldrootSpec } from '../../engine/systems/garden';
import { refinedFor } from '../../engine/systems/refined';
import { workedInNow } from '../../engine/systems/craftStakes'; // the Foundations audit, 8 Dec 2026
// The Foundations audit, 8 Dec 2026: the next harvest and what a field's fertiliser does.
import { FertiliserNote, NextHarvestLine } from '../MaterialUse';
import { fieldsHalted, weatherFarmingMult, weatherNow } from '../../engine/systems/weather';
import { FieldsSkyEnds } from '../SeasonNow'; // the Foundations audit, 8 Dec 2026
import { isGatherTool, toolBonusWords } from '../../data/gatheringTools';
import { roomFor } from '../../engine/supporter';
import { compareItems, itemName } from '../../data/itemNames';
import { useState, type ReactNode } from 'react';
import { FORMATION_PRESETS_MAX, presetMissing } from '../../engine/systems/formations';
import { FIRE_MODES, FIRE_SKILLS, gradesForSkill, PACE_NAMES, QUALITY_SKILLS, QUALITY_THRESHOLDS, type FireMode } from '../../data/crafting';
import { CROP_BY_ID, CROPS, FERTILIZER, PLOT_LEVELS } from '../../data/farming';
import { FORMATION_SLOT_LEVELS } from '../../data/formations';
import { gradesOf, isGraded, ITEMS } from '../../data/items';
import type { SkillActionDef, SkillId, ToolKind } from '../../data/types';
import { qualityTierRange, ruinChance } from '../../engine/systems/crafting';
import { furnaceProtects } from '../../engine/systems/skills';
import { gatherToolBonus, gatherToolParts } from '../../engine/systems/enchanting';
import { cropUnlocked, growthRate, growthTarget, isPlotReady, plotCount } from '../../engine/systems/farming';
import type { GameState } from '../../engine/state';
import { roomLevel } from '../../engine/systems/abode';
import { formationOf, formationSlotCount, upkeepPerHour } from '../../engine/systems/formations';
import { Bar, ConfirmButton, ModifierList, SteadySelect } from '../components';
import { duration, fmt, pct, signed } from '../format';
// The Foundations audit, 8 Dec 2026: today's reading said on the craft it moves.
import { ReadingOnCraftLine } from '../FoundationsClarity';
import { useGame } from '../useGame';
import './cultivation.css';
import { CloseMark } from '../CloseMark';

// ── Crafting setup (every craft with grades) ───────────────

const TOOL_LABELS: Record<ToolKind, string> = { furnace: 'Furnace', hammer: 'Hammer', flame: 'Flame', brush: 'Brush', compass: 'Compass', wok: 'Wok', knife: 'Knife', axe: 'Axe', pickaxe: 'Pickaxe', sickle: 'Sickle', leash: 'Leash', board: 'Divining board', hoe: 'Spirit hoe', stylus: 'Stylus', rod: 'Fishing rod' };

/** Where each craft's tool comes from, and what serves it beside the tool. */
const TOOL_NOTES: Partial<Record<SkillId, string>> = {
  alchemy: 'Furnaces are forged; flames are found in the world. Your flame serves alchemy, forging and cuisine.',
  forging: 'Hammers are forged; flames are found in the world. Your flame serves alchemy, forging and cuisine.',
  cuisine: 'Woks are forged; flames are found in the world. Your flame serves alchemy, forging and cuisine.',
  talismans: 'Brushes are made here, at the talisman bench. No flame: a brush counts for a furnace and a flame together.',
  formations: 'Compasses are made here, at the array table. No flame: a compass counts for a furnace and a flame together.',
  puppetry: 'Carving knives are forged. No flame: a knife counts for a furnace and a flame together.',
};

/** What a tool is worth, as its rack shows it: quality, or a gathering tool's speed and haul. */
function toolWorth(id: string): string {
  const t = ITEMS[id].tool!;
  return t.gather && isGatherTool(t.kind) ? toolBonusWords(t.kind, t.gather.speedPct, t.gather.yieldPct) : `+${t.quality}`;
}

export function ToolRow({ kind, label = TOOL_LABELS[kind] }: { kind: ToolKind; label?: string }) {
  const game = useGame();
  const s = game.state;
  const current = s.crafting[kind];
  const options = Object.keys(s.bank).filter((id) => ITEMS[id]?.tool?.kind === kind).sort(compareItems);
  return (
    <div className="spread wrap">
      <span className="muted" style={{ minWidth: 70 }}>{label}</span>
      <span style={{ flex: 1 }}>
        {current ? (
          <>
            {ITEMS[current].icon} {itemName(current)} <span className="muted">({toolWorth(current)})</span>
          </>
        ) : (
          <span className="faint">{kind === 'flame' ? 'Mundane fire (+0)' : 'None (+0)'}</span>
        )}
      </span>
      {options.length > 0 && (
        <SteadySelect aria-label="Equip a tool" value="" onChange={(e) => e.target.value && game.equipTool(e.target.value)}>
          <option value="">{current ? 'Swap…' : 'Set up…'}</option>
          {options.map((id) => (
            <option key={id} value={id}>
              {itemName(id)} ({toolWorth(id)})
            </option>
          ))}
        </SteadySelect>
      )}
      {current && (
        <button className="small" onClick={() => game.unequipTool(kind)}>
          Remove
        </button>
      )}
    </div>
  );
}

/** Whether a profession's setup is shown open, kept in this browser (a per-device choice, not the save). */
const setupKey = (skill: SkillId) => `ascendant-dao:setup-open:${skill}`;

function useSetupOpen(skill: SkillId): [boolean, (open: boolean) => void] {
  const [open, setOpenState] = useState(() => {
    try {
      return localStorage.getItem(setupKey(skill)) === '1';
    } catch {
      return false;
    }
  });
  const setOpen = (v: boolean) => {
    setOpenState(v);
    try {
      if (v) localStorage.setItem(setupKey(skill), '1');
      else localStorage.removeItem(setupKey(skill));
    } catch {
      // Private windows refuse storage; the fold just is not remembered.
    }
  };
  return [open, setOpen];
}

/**
 * A profession's setup as one line that says what is set, ending in Change, which opens the controls
 * in place (the interface redesign: the recipes come first, and the setup is a line above them, not a
 * panel to scroll past on a phone).
 */
function SetupFold({ skill, summary, children }: { skill: SkillId; summary: ReactNode; children: ReactNode }) {
  const [open, setOpen] = useSetupOpen(skill);
  const id = `setup-${skill}`;
  return (
    <section className="panel col mb-3 setup-fold" aria-label="Setup">
      <div className="setup-line">
        <span className="setup-summary text-sm">
          <strong>Setup</strong> <span className="muted">{summary}</span>
        </span>
        <button className="small" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
          {open ? 'Done' : 'Change'}
        </button>
      </div>
      {open && (
        <div id={id} className="col stack-2">
          {children}
        </div>
      )}
    </section>
  );
}

/** A tool in a few words for the setup line: its name and worth, or what stands in for it. */
function toolSummary(s: GameState, kind: ToolKind, label: string): string {
  const id = s.crafting[kind];
  if (!id) return `${label}: ${kind === 'flame' ? 'mundane fire' : 'none'}`;
  return `${label}: ${ITEMS[id].name} (${toolWorth(id)})`;
}

/** A gatherer's tool, as the same one line with Change (herbs, ore, wood). */
export function GatherSetup({ skill, kind }: { skill: SkillId; kind: ToolKind }) {
  const s = useGame().state;
  // What it is worth here with its glyphs (systems/enchanting.ts), not the bare tool alone.
  const b = gatherToolBonus(s, skill);
  const parts = gatherToolParts(s, skill);
  const id = s.crafting[kind];
  const summary = id
    ? `${TOOL_LABELS[kind]}: ${ITEMS[id].name}${(b.speedPct > 0 || b.yieldPct > 0) && isGatherTool(kind) ? ` (${toolBonusWords(kind, b.speedPct, b.yieldPct)})` : ''}`
    : `${TOOL_LABELS[kind]}: none`;
  return (
    <SetupFold skill={skill} summary={summary}>
      <ToolRow kind={kind} />
      {parts.length > 1 && isGatherTool(kind) && (
        // Which piece gives what: the tool and each glyph in it (systems/enchanting.ts, gatherToolParts).
        <span className="text-xs">
          {parts.map((p) => `${p.label}: ${toolBonusWords(kind, p.speedPct, p.yieldPct)}`).join(' · ')}
        </span>
      )}
      <span className="faint text-xs">A {kind} is forged at the anvil (Artifact Forging). Glyphs set into it on the Enchanting page help this work alone.</span>
    </SetupFold>
  );
}

export function CraftingSetup({ skill }: { skill: SkillId }) {
  const game = useGame();
  const s = game.state;
  const tool = QUALITY_SKILLS[skill]!;
  // Over a fire it is the heat; at a bench it is the pace. One setting either way, as one pair of hands keeps one pace.
  const fire = FIRE_SKILLS.has(skill);
  const named = (mode: FireMode) => (fire ? { name: `${FIRE_MODES[mode].name} fire`, description: FIRE_MODES[mode].description } : { name: PACE_NAMES[mode].name, description: PACE_NAMES[mode].description });
  const cap = s.crafting.qualityCap?.[skill];
  const capName = cap !== undefined && cap !== null ? gradesForSkill(skill)[cap]?.name : undefined;
  const summary = [
    toolSummary(s, tool, TOOL_LABELS[tool]),
    fire && toolSummary(s, 'flame', 'Flame'),
    named(s.crafting.fireMode).name,
    capName ? `no better than ${capName}` : 'any grade',
    s.crafting.refined?.[skill] && REFINED_BY_ID[s.crafting.refined[skill]!] && `worked in: ${REFINED_BY_ID[s.crafting.refined[skill]!].name}`,
  ]
    .filter(Boolean)
    .join(' · ');
  return (
    <SetupFold skill={skill} summary={summary}>
      <ToolRow kind={tool} label={TOOL_LABELS[tool]} />
      {fire && <ToolRow kind="flame" label="Flame" />}
      <div className="segmented">
        {(Object.keys(FIRE_MODES) as FireMode[]).map((mode) => (
          <button key={mode} className={s.crafting.fireMode === mode ? 'active' : ''} onClick={() => game.setFireMode(mode)} title={named(mode).description}>
            {named(mode).name}
          </button>
        ))}
      </div>
      <div className="faint text-sm">{named(s.crafting.fireMode).description}</div>
      <div className="faint text-xs detail-2">
        Quality score thresholds: {QUALITY_THRESHOLDS.join(' / ')}. {TOOL_NOTES[skill]}
      </div>
      <label className="row wrap">
        <span className="muted text-sm">Make nothing better than</span>
        <SteadySelect
          aria-label="Highest grade to make"
          value={s.crafting.qualityCap?.[skill] ?? ''}
          onChange={(e) => game.setQualityCap(skill, e.target.value === '' ? null : Number(e.target.value))}
        >
          <option value="">Any grade</option>
          {gradesForSkill(skill).map((g, i) => (
            <option key={g.id} value={i}>
              {g.name}
            </option>
          ))}
        </SteadySelect>
      </label>
      <span className="faint text-xs detail-2">Held to one grade, what you make stacks, and a recipe that wants a plain grade is easy to feed.</span>
      <WorkedIn skill={skill} />
    </SetupFold>
  );
}

/**
 * The refined material worked into every batch of this craft (roadmap stage 58, systems/refined.ts):
 * spent one a batch while you hold it, for a finer batch, and at the anvil the stat its property gives.
 */
function WorkedIn({ skill }: { skill: SkillId }) {
  const game = useGame();
  const s = game.state;
  const choices = refinedFor(skill);
  if (!choices.length) return null;
  const chosen = s.crafting.refined?.[skill] ?? '';
  const r = chosen ? REFINED_BY_ID[chosen] : undefined;
  return (
    <>
      <label className="row wrap">
        <span className="muted text-sm">Work in</span>
        <SteadySelect aria-label="Refined material to work in" value={chosen} onChange={(e) => game.setWorkedIn(skill, e.target.value || null)}>
          <option value="">Nothing</option>
          {choices.map((c) => (
            <option key={c.id} value={c.id}>
              {c.icon} {c.name} (+{c.quality} quality, {(s.bank[c.id] ?? 0).toLocaleString()} held)
            </option>
          ))}
        </SteadySelect>
      </label>
      <span className="faint text-xs">
        {r
          ? `One ${r.name} a batch while you hold any${PROPERTIES[r.property].forges && Object.keys(PROPERTIES[r.property].forges).length ? `, and ${PROPERTIES[r.property].what}, forged at a band from your level` : ''}. With none left, batches go on as before.`
          : 'A refined material made at another craft, spent one a batch for a finer one.'}
      </span>
      {/* The batch it goes into now, named (the Foundations audit, 8 Dec 2026). */}
      {(() => {
        const now = workedInNow(s, skill);
        return now ? <span className="faint text-xs">Your {now.batch} batch under way takes one {now.material} as it comes out.</span> : null;
      })()}
    </>
  );
}

export function QualityPreview({ def }: { def: SkillActionDef }) {
  const game = useGame();
  const out = def.outputs[0] && ITEMS[def.outputs[0].itemId];
  if (!out) return null;
  // Grandmother Ye's furnace: said before the batch, spent only by it (a look here never spends it).
  const protectedBatch = furnaceProtects(game.state, def);
  const ruin = protectedBatch ? 0 : ruinChance(game.state, def);
  const protectedNote = <span className="jade">Next batch protected · 0% ruin</span>;
  // A craft with no grades (a tool, a compass) can still be ruined by a fierce pace, and the chance
  // was hidden with the grades (Laughterer, 2026-11-10).
  if (!isGraded(out.id)) return protectedBatch ? <div className="text-xs">{protectedNote}</div> : ruin > 0 ? <div className="text-xs danger-text">{pct(ruin)} ruin</div> : null;
  const grades = gradesOf(out.id);
  const [lo, hi] = qualityTierRange(game, def);
  return (
    <div className="text-xs">
      <span className="faint">Grade: </span>
      <span style={{ color: grades[lo].color }}>{grades[lo].name}</span>
      {hi !== lo && (
        <>
          {' – '}
          <span style={{ color: grades[hi].color }}>{grades[hi].name}</span>
        </>
      )}
      {protectedBatch ? <> · {protectedNote}</> : ruin > 0 && <span className="danger-text"> · {pct(ruin)} ruin</span>}
      <ReadingOnCraftLine def={def} gradeNames={grades.map((g) => g.name)} />
    </div>
  );
}

// ── Spirit Farming ─────────────────────────────────────────

/** One spirit field: planting, fertilising, harvesting. Also opened from its bed in the cave abode's herb garden (world3d/RoomMode.tsx). */
export function PlotCard({ index }: { index: number }) {
  const game = useGame();
  const s = game.state;
  const [choice, setChoice] = useState('');
  const unlocked = index < plotCount(s);
  const plot = s.farming.plots[index];
  const crop = plot?.crop ? CROP_BY_ID[plot.crop] : undefined;

  if (!unlocked) {
    return (
      <div className="card locked">
        <strong>🔒 Plot {index + 1}</strong>
        <span className="faint">Farming level {PLOT_LEVELS[index]}</span>
      </div>
    );
  }

  if (!crop) {
    const options = CROPS.filter((c) => cropUnlocked(s, c).ok && (s.bank[c.seed] ?? 0) > 0);
    return (
      <div className="card">
        <strong>Plot {index + 1}</strong>
        <span className="faint">Empty field</span>
        {/* Why auto-replant left it empty (roadmap stage 52). */}
        {s.farming.auto && plot.last && CROP_BY_ID[plot.last] && (s.bank[CROP_BY_ID[plot.last].seed] ?? 0) <= 0 && (
          <span className="warning-text text-xs">
            Not replanted: no {ITEMS[CROP_BY_ID[plot.last].seed].name} left for the {CROP_BY_ID[plot.last].name}.
          </span>
        )}
        <SteadySelect aria-label={`Crop for field ${index + 1}`} value={choice} onChange={(e) => setChoice(e.target.value)}>
          <option value="">Choose a seed…</option>
          {options.map((c) => (
            <option key={c.id} value={c.id}>
              {c.icon} {c.name} ({s.bank[c.seed]})
            </option>
          ))}
        </SteadySelect>
        <button className="small primary" disabled={!choice} onClick={() => game.plant(index, choice)}>
          Plant
        </button>
      </div>
    );
  }

  const target = growthTarget(crop);
  const ready = isPlotReady(s, index);
  const remaining = (target - plot.growthSec) / growthRate(game);
  return (
    <div className={`card ${ready ? 'active' : ''}`}>
      <div className="spread">
        <strong>
          {crop.icon} {crop.name}
        </strong>
        {plot.fertilized && <span className="tag">{fertiliserName(plot.fertilizer ?? FERTILIZER)}</span>}
      </div>
      {s.farming.auto && !plot.fertilized && !bestFertiliser(s, crop) && <span className="faint text-xs">Growing without fertiliser: none left to put on it.</span>}
      {/* What its fertiliser does for this crop (the Foundations audit, 8 Dec 2026). */}
      <FertiliserNote index={index} />
      <Bar kind="gold" value={plot.growthSec} max={target} label={ready ? 'Ready' : duration(remaining)} />
      <div className="row wrap">
        {ready && (
          <button className="small primary" onClick={() => game.harvest(index)}>
            Harvest
          </button>
        )}
        {/* Each fertiliser held, the one that suits this crop first (roadmap stage 58, data/garden.ts). */}
        {!plot.fertilized &&
          FERTILISERS.filter((f) => (s.bank[f.itemId] ?? 0) > 0)
            .sort((a, b) => fertiliserYield(b, crop) - fertiliserYield(a, crop))
            .map((f) => (
              <button key={f.itemId} className="small" title={f.what} onClick={() => game.fertilize(index, f.itemId)}>
                {ITEMS[f.itemId].icon} {ITEMS[f.itemId].name} ({s.bank[f.itemId]})
              </button>
            ))}
        {/* Ripe or still growing, digging up is final, so both ask first and name the plot and crop. */}
        <ConfirmButton
          className="small danger"
          question={
            ready
              ? `Dig up the ripe ${crop.name} in Plot ${index + 1}? The harvest is lost.`
              : `Dig up the ${crop.name} growing in Plot ${index + 1}, ${duration(remaining)} from ripe? The seed is lost.`
          }
          confirm="Dig it up"
          onConfirm={() => game.clearPlot(index)}
          title={ready ? 'Dig up the crop. The harvest is lost.' : 'Dig up the crop. The seed is lost.'}
        >
          Clear
        </ConfirmButton>
      </div>
    </div>
  );
}

/** The crop list's folds, matching the level sections on every profession's page. */
const CROP_BANDS: [number, number][] = [
  [1, 20],
  [21, 40],
  [41, 60],
  [61, 80],
  [81, 100],
  [101, 120],
];

/** A crop's growing time: "45 min", "10 h 30 min". The upper crops take most of a real day. */
function growthTime(min: number): string {
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  return min % 60 ? `${h} h ${min % 60} min` : `${h} h`;
}

/**
 * Plant every empty field with one crop in one press (roadmap stage 52), as far as its seeds go: the
 * fields to fill and the seeds you hold are said on the button.
 */
function PlantEmpty() {
  const game = useGame();
  const s = game.state;
  const [choice, setChoice] = useState('');
  const [said, setSaid] = useState<string | null>(null);
  const empty = s.farming.plots.slice(0, plotCount(s)).filter((p) => !p.crop).length;
  if (empty < 2) return null;
  const options = CROPS.filter((c) => cropUnlocked(s, c).ok && (s.bank[c.seed] ?? 0) > 0);
  if (!options.length) return null;
  const crop = CROP_BY_ID[choice];
  const n = crop ? Math.min(empty, s.bank[crop.seed] ?? 0) : 0;
  return (
    <div className="row wrap text-sm" style={{ gap: 6 }}>
      <span className="muted">{empty} empty fields:</span>
      <SteadySelect aria-label="Crop for every empty field" value={choice} onChange={(e) => setChoice(e.target.value)}>
        <option value="">Choose a seed…</option>
        {options.map((c) => (
          <option key={c.id} value={c.id}>
            {c.icon} {c.name} ({s.bank[c.seed]})
          </option>
        ))}
      </SteadySelect>
      <button
        className="small primary"
        disabled={!crop}
        onClick={() => {
          const planted = game.plantEmpty(choice);
          setSaid(planted ? `Planted ${planted} ${planted === 1 ? 'field' : 'fields'} with ${crop!.name}.` : 'Nothing was planted.');
        }}
      >
        {crop ? `Plant ${n} ${n === 1 ? 'field' : 'fields'}` : 'Plant them all'}
      </button>
      {said && (
        <span className="faint text-xs" role="status">
          {said}
        </span>
      )}
    </div>
  );
}

export function FarmPanel() {
  const game = useGame();
  const s = game.state;
  return (
    <>
      <section className="panel col mb-4">
        <div className="spread wrap">
          <h2 className="h3">Spirit Fields</h2>
          <label className="row" style={{ cursor: 'pointer' }}>
            <input type="checkbox" checked={s.farming.auto} onChange={(e) => game.setFarmAuto(e.target.checked)} />
            Auto-harvest & replant (uses seeds, and the fertiliser that suits each crop)
          </label>
        </div>
        {/* Winter stops a field with nothing to shelter it; rain quickens it (roadmap stage 57). */}
        {fieldsHalted(s) ? (
          <div role="status" className="warning-text text-sm">
            ❄️ Winter: the fields stand still until spring. A Herb Garden in your Cave Abode would shelter them.
          </div>
        ) : (
          weatherFarmingMult(s) > 1 && <div className="jade text-sm">{weatherNow(s).effect.icon} {weatherNow(s).effect.words}</div>
        )}
        {/* How long winter or the rain lasts (the Foundations audit, 8 Dec 2026). */}
        <FieldsSkyEnds />
        <PlantEmpty />
        {/* What comes in next, and when (the Foundations audit, 8 Dec 2026). */}
        <NextHarvestLine />
        {/* The plots by what they want of you (the UI review, 2026-12-09): ripe ones to harvest, empty
            ones to sow, then those growing, then those not yet open. Each keeps its own number. */}
        {(() => {
          const all = s.farming.plots.map((_, i) => i);
          const open = (i: number) => i < plotCount(s);
          const sown = (i: number) => !!s.farming.plots[i]?.crop;
          const groups: [string, number[]][] = [
            ['Ready to harvest', all.filter((i) => open(i) && sown(i) && isPlotReady(s, i))],
            ['Empty', all.filter((i) => open(i) && !sown(i))],
            ['Growing', all.filter((i) => open(i) && sown(i) && !isPlotReady(s, i))],
            ['Not yet open', all.filter((i) => !open(i))],
          ];
          return groups
            .filter(([, list]) => list.length > 0)
            .map(([name, list]) => (
              <div key={name} className="col" style={{ gap: 'var(--space-1)' }}>
                <span className="muted text-sm">
                  {name} · {list.length}
                </span>
                <div className="grid">
                  {list.map((i) => (
                    <PlotCard key={i} index={i} />
                  ))}
                </div>
              </div>
            ));
        })()}
        {game.mods().farmingSpeedPct > 0 && <div className="muted text-sm">Growth speed {signed(game.mods().farmingSpeedPct)}%</div>}
      </section>

      <GardenPanel />

      <section className="panel col">
        <h2 className="h3">Crops</h2>
        {/* In the same twenty-level folds as every profession's recipes: twenty-one crops in one
            grid was a wall, and the ones worth reading are the ones near your level. */}
        {CROP_BANDS.map(([lo, hi]) => {
          const crops = CROPS.filter((c) => c.level >= lo && c.level <= hi);
          const open = crops.filter((c) => cropUnlocked(s, c).ok).length;
          if (!crops.length) return null;
          return (
            <details key={lo} className="venue">
              <summary>
                <span className="venue-title">
                  Levels {lo}&ndash;{hi}
                </span>
                <span className={`detail-2 ${open === 0 ? 'faint text-xs' : 'jade text-xs'}`}>
                  {open === 0 ? `${crops.length} still out of reach` : `${open} of ${crops.length} open to you`}
                </span>
              </summary>
              <div className="grid">
                {crops.map((c) => {
                  const check = cropUnlocked(s, c);
                  return (
                    <div key={c.id} className={`card stack-1 ${check.ok ? '' : 'locked'}`}>
                      <strong>
                        {c.icon} {c.name}
                      </strong>
                      <span className="faint text-xs">
                        Lv {c.level} · {growthTime(c.growthMin)} · yields {c.yield[0]}–{c.yield[1]} · {fmt(c.xp)} xp
                      </span>
                      <span className="faint text-xs">
                        Seeds: {s.bank[c.seed] ?? 0} {ITEMS[c.seed].name}
                      </span>
                      {c.bonus && <span className="muted text-xs">{pct(c.bonus.chance)} chance of {ITEMS[c.bonus.itemId].name}</span>}
                      {!check.ok && <span className="danger-text text-xs">{check.reason}</span>}
                    </div>
                  );
                })}
              </div>
            </details>
          );
        })}
      </section>
    </>
  );
}

// ── Formations ─────────────────────────────────────────────

/** Slots = skill slots + Formation Core levels, so name whichever single upgrade would open this slot. */
function slotUnlockHint(s: GameState, index: number): string {
  const core = roomLevel(s, 'formationCore');
  const fromSkill = formationSlotCount(s) - core;
  const extra = index + 1 - (fromSkill + core);
  const options: string[] = [];
  const skillLevelNeeded = FORMATION_SLOT_LEVELS[fromSkill + extra - 1];
  if (skillLevelNeeded !== undefined) options.push(`Formations level ${skillLevelNeeded}`);
  if (core + extra <= 3) options.push(`Formation Core level ${core + extra}`);
  return options.length ? options.join(' or ') : 'Needs higher Formations and a Formation Core';
}

function FormationSlot({ index }: { index: number }) {
  const game = useGame();
  const s = game.state;
  const [choice, setChoice] = useState('');
  const unlocked = index < formationSlotCount(s);
  const itemId = s.formations.slots[index];
  const def = itemId ? formationOf(itemId) : undefined;
  // What a disc does, said the same way set in the slot and chosen for it: the choice showed a name
  // and a count, and what it gave and burned only after it was installed (a review, 2026-11-29).
  const says = (f: NonNullable<typeof def>) => (
    <>
      <div className="faint text-xs">{f.description}</div>
      {/* Per hour, not one use (the Foundations audit, 8 Dec 2026). */}
      <span className="faint text-xs">Held while set, paid by the hour:</span>
      <ModifierList modifiers={f.modifiers} />
      <span className="faint text-xs">Upkeep 💠 {fmt(f.upkeepPerHour)}/hour</span>
    </>
  );
  // Only a disc still in the ring: one sold or set elsewhere since it was chosen is no choice.
  const chosen = choice && (s.bank[choice] ?? 0) > 0 ? formationOf(choice) : undefined;
  const discs = Object.keys(s.bank).filter((id) => ITEMS[id]?.formation && s.bank[id] > 0).sort(compareItems);

  if (!unlocked) {
    return (
      <div className="card locked">
        <strong>🔒 Formation Slot {index + 1}</strong>
        <span className="faint">{slotUnlockHint(s, index)}</span>
      </div>
    );
  }
  if (!def) {
    return (
      <div className="card">
        <strong>Formation Slot {index + 1}</strong>
        <span className="faint">Empty</span>
        <SteadySelect aria-label={`Formation disc for slot ${index + 1}`} value={choice} onChange={(e) => setChoice(e.target.value)}>
          <option value="">Choose a disc…</option>
          {discs.map((id) => (
            <option key={id} value={id}>
              {formationOf(id)?.name} ({s.bank[id]})
            </option>
          ))}
        </SteadySelect>
        {chosen && says(chosen)}
        <button className="small primary" disabled={!chosen} onClick={() => { game.installFormation(index, choice); setChoice(''); }}>
          {chosen ? `Set the ${chosen.name} in slot ${index + 1}` : 'Install'}
        </button>
      </div>
    );
  }
  return (
    <div className={`card ${s.formations.powered ? 'active' : 'locked'}`}>
      <strong>
        {def.icon} {def.name}
      </strong>
      {says(def)}
      {/* Replacing it shows the disc chosen against the one set here, before either moves (the UI
          review, 2026-12-09): it used to mean taking this one up blind, then choosing again. */}
      {discs.length > 0 && (
        <SteadySelect aria-label={`Replace the ${def.name} in slot ${index + 1}`} value={choice} onChange={(e) => setChoice(e.target.value)}>
          <option value="">Replace with…</option>
          {discs.map((id) => (
            <option key={id} value={id}>
              {formationOf(id)?.name} ({s.bank[id]})
            </option>
          ))}
        </SteadySelect>
      )}
      {chosen && (
        <div className="col" style={{ gap: 2, borderTop: '1px solid var(--border)', paddingTop: 6 }} aria-label="In its place">
          <strong className="text-sm">
            In its place: {chosen.icon} {chosen.name}
          </strong>
          {says(chosen)}
          <span className={chosen.upkeepPerHour > def.upkeepPerHour ? 'warning-text text-xs' : 'faint text-xs'}>
            Upkeep {chosen.upkeepPerHour === def.upkeepPerHour ? 'the same' : `${chosen.upkeepPerHour > def.upkeepPerHour ? '+' : '−'}💠 ${fmt(Math.abs(chosen.upkeepPerHour - def.upkeepPerHour))}/hour`}. The {def.name} goes back to your ring.
          </span>
          <button
            className="small primary"
            onClick={() => {
              game.removeFormation(index);
              game.installFormation(index, choice);
              setChoice('');
            }}
          >
            Set the {chosen.name} here
          </button>
        </div>
      )}
      <button className="small danger" onClick={() => game.removeFormation(index)}>
        Take up the {def.name}
      </button>
    </div>
  );
}

/**
 * Every disc up at once, and one formation into every empty slot at once: a layout laid by hand was one
 * slot at a time (allhailgingging, 2026-12-04).
 */
function FormationFill() {
  const game = useGame();
  const s = game.state;
  const open = formationSlotCount(s);
  const empty = s.formations.slots.slice(0, open).filter((id) => !id).length;
  const laid = s.formations.slots.filter(Boolean).length;
  const discs = Object.keys(s.bank).filter((id) => ITEMS[id]?.formation && s.bank[id] > 0).sort(compareItems);
  const [choice, setChoice] = useState('');
  const [count, setCount] = useState('');
  const disc = choice && (s.bank[choice] ?? 0) > 0 ? choice : '';
  const most = disc ? Math.min(empty, s.bank[disc]) : 0;
  const n = Math.max(0, Math.min(most, count === '' ? most : Math.floor(Number(count)) || 0));
  return (
    <div className="row wrap" style={{ gap: 6 }}>
      {empty > 0 && discs.length > 0 && (
        <>
          <SteadySelect aria-label="Formation disc for the empty slots" value={disc} onChange={(e) => setChoice(e.target.value)}>
            <option value="">Choose a disc…</option>
            {discs.map((id) => (
              <option key={id} value={id}>
                {formationOf(id)?.name} ({s.bank[id]})
              </option>
            ))}
          </SteadySelect>
          <label className="row text-sm" style={{ gap: 6 }}>
            <span className="muted">How many</span>
            <input type="number" min={1} max={most || empty} value={count} placeholder={String(most || empty)} style={{ width: '5em' }} onChange={(e) => setCount(e.target.value)} />
          </label>
          <button className="small primary" disabled={!disc || n <= 0} onClick={() => { game.fillFormations(disc, n); setCount(''); }}>
            {disc && n > 0 ? `Lay out ${n} in the empty slots` : 'Lay out in the empty slots'}
          </button>
        </>
      )}
      {laid > 0 && (
        <button className="small" onClick={() => game.clearFormations()}>
          Take up every disc
        </button>
      )}
    </div>
  );
}

/** Named layouts to change into at a press. */
function FormationPresets() {
  const game = useGame();
  const s = game.state;
  const presets = s.formations.presets;
  const [name, setName] = useState('');
  return (
    <div className="col" style={{ gap: 6 }}>
      <strong className="text-sm">Layouts</strong>
      {presets.map((p, i) => {
        const missing = presetMissing(s, i);
        return (
          <div key={i} className="spread wrap">
            <span>
              {p.name}
              {missing.length > 0 && <span className="warning-text text-xs"> · short of {missing.length}</span>}
            </span>
            <span className="row" style={{ gap: 6 }}>
              <button className="small" onClick={() => game.applyFormationPreset(i)}>
                Lay out
              </button>
              <button className="small" onClick={() => game.saveFormationPreset(i, p.name)}>
                Save over
              </button>
              <button className="small" aria-label={`Delete ${p.name}`} onClick={() => game.deleteFormationPreset(i)}>
                <CloseMark />
              </button>
            </span>
          </div>
        );
      })}
      {presets.length < roomFor(FORMATION_PRESETS_MAX) && (
        <div className="row wrap" style={{ gap: 6 }}>
          <label className="row text-sm" style={{ gap: 6 }}>
            <span className="muted">Name</span>
            <input value={name} maxLength={24} onChange={(e) => setName(e.target.value)} />
          </label>
          <button
            className="small"
            onClick={() => {
              game.saveFormationPreset(presets.length, name);
              setName('');
            }}
          >
            Keep what is laid out now
          </button>
        </div>
      )}
    </div>
  );
}

export function FormationSlots() {
  const game = useGame();
  const s = game.state;
  const upkeep = upkeepPerHour(s);
  return (
    <section className="panel col mb-4">
      <div className="spread wrap">
        <h2 className="h3">Cave Abode Formations</h2>
        <span className={s.formations.powered ? 'jade' : 'danger-text'}>{s.formations.powered ? 'Active' : 'Dark, no spirit stones'}</span>
      </div>
      <div className="faint text-sm">
        Upkeep 💠 {fmt(upkeep)}/hour
        {upkeep > 0 && `, your ${fmt(s.spiritStones)} spirit stones last ${duration((s.spiritStones / upkeep) * 3600)}`}
      </div>
      <FormationFill />
      <div className="grid">
        {s.formations.slots.map((_, i) => (
          <FormationSlot key={i} index={i} />
        ))}
      </div>
      <FormationPresets />
    </section>
  );
}

/**
 * The spirit tree past the Tree of Ages (the progression rework, systems/garden.ts): what its roots
 * grow, where its canopy's shade is turned, and the Worldroot's specialty. Each one a thing to do.
 */
function TreeBeyondAges() {
  const game = useGame();
  const s = game.state;
  const stage = treeStage(s);
  const crop = rootCrop(s);
  const rootBlocked = rootHerbBlocker(s);
  const shade = canopyShade(s);
  const spec = worldrootSpec(s);
  const specBlocked = worldrootBlocker(s);
  const chamber = roomLevel(s, 'meditation') > 0;
  const open = CROPS.filter((c) => cropUnlocked(s, c).ok);
  return (
    <div className="col stack-1 text-sm">
      <div className="col" style={{ gap: 2 }}>
        <strong>{TREE_STAGES[DEEP_ROOTED_STAGE].name}: the root crop</strong>
        {rootBlocked ? (
          <span className="muted text-xs">{rootBlocked}</span>
        ) : (
          <span className="text-xs">
            {rootHarvestQty(s)} {crop ? ITEMS[crop.harvest].name : ''} every 2 hours, without a field, while you are away too (up to {ROOT_HERB_HELD} harvests).
          </span>
        )}
        {open.length > 0 && (
          <SteadySelect aria-label="What the roots grow" value={crop?.id ?? ''} onChange={(e) => game.setTreeRootCrop(e.target.value)}>
            {open.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </SteadySelect>
        )}
      </div>
      {stage >= SOULSHADE_STAGE && (
        <div className="col" style={{ gap: 2 }}>
          <strong>{TREE_STAGES[SOULSHADE_STAGE].name}</strong>
          <span className="text-xs">
            Its shade over the fields: they grow {CANOPY_PCT}% faster. Over the Meditation Chamber: +{CANOPY_PCT}% Soul cultivation speed{chamber ? '' : ' (build the chamber first)'}.
          </span>
          <div className="row wrap" role="group" aria-label="Where the canopy's shade falls">
            <button className={`small ${shade === 'fields' ? 'primary' : ''}`} aria-pressed={shade === 'fields'} onClick={() => game.setTreeCanopy('fields')}>
              Over the fields
            </button>
            <button className={`small ${shade === 'chamber' ? 'primary' : ''}`} aria-pressed={shade === 'chamber'} disabled={!chamber} onClick={() => game.setTreeCanopy('chamber')}>
              Over the chamber
            </button>
          </div>
        </div>
      )}
      {stage >= WORLDROOT_STAGE && (
        <div className="col" style={{ gap: 2 }}>
          <strong>{TREE_STAGES[WORLDROOT_STAGE].name}: its specialty</strong>
          <span className="muted text-xs">Changed once a day. {specBlocked ?? ''}</span>
          <div className="col" role="group" aria-label="The Worldroot's specialty" style={{ gap: 4 }}>
            {WORLDROOT_SPECS.map((w) => (
              <button key={w.id} className={`small ${spec === w.id ? 'primary' : ''}`} aria-pressed={spec === w.id} disabled={spec !== w.id && !!specBlocked} onClick={() => game.setWorldroot(w.id)} style={{ textAlign: 'left' }}>
                {w.name}: {w.says}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * The garden beyond the fields (roadmap stage 58, systems/garden.ts): what a full garden gives, the
 * Herb Garden's top levels, what each fertiliser suits, and the spirit tree that grows across lives.
 */
function GardenPanel() {
  const game = useGame();
  const s = game.state;
  const plots = plotCount(s);
  const garden = roomLevel(s, 'herbGarden');
  const stage = treeStage(s);
  const next = TREE_STAGES[stage + 1];
  const full = garden > 0 && gardenFull(s, plots);
  const feeds = "the garden feeds your spirit vein (+3% cultivation) and takes a fifth off your arrays' upkeep";
  return (
    <section className="panel col stack-2 mb-4" aria-label="The spirit garden">
      <h2 className="h3">The spirit garden</h2>
      <span className="muted text-sm">
        {garden <= 0
          ? 'Build a Herb Garden in your Cave Abode to plant a spirit tree and let a full garden feed the abode.'
          : full
            ? `Every field is growing: ${feeds}.`
            : `Keep every field growing and ${feeds}.`}
        {garden >= GARDEN_TOP_FROM && ` The Herb Garden's top levels add ${Math.round(gardenTopYield(s) * 100)}% to every harvest.`}
      </span>
      <div className="faint text-xs">
        {FERTILISERS.map((f) => `${ITEMS[f.itemId].name}: ${f.what}`).join(' · ')}. The Beast Pen gives manure and the Spirit Spring silt, one every two hours each.
      </div>
      {treePlanted(s) ? (
        <div className="col stack-1">
          <strong>🌳 Your spirit tree · {TREE_STAGES[stage].name}</strong>
          {next ? (
            <Bar kind="qi" value={treeGrowth(s) - TREE_STAGES[stage].growth} max={next.growth - TREE_STAGES[stage].growth} label={`To ${next.name}: ${next.words}`} />
          ) : (
            <span className="jade text-sm">Fully grown.</span>
          )}
          <span className="faint text-xs">
            Every harvest feeds it, and it stands in every life you live.
            {stage > 0 && ` It gives ${TREE_STAGES.slice(1, stage + 1)
              .map((x) => x.words)
              .join(', ')}.`}
          </span>
          {stage >= DEEP_ROOTED_STAGE && <TreeBeyondAges />}
        </div>
      ) : (
        <div className="row wrap">
          <button className="small primary" disabled={garden <= 0} onClick={() => game.plantTree()}>
            Plant a spirit tree
          </button>
          <span className="faint text-xs">Once, for every life after. Every harvest feeds it through ten stages, each with a gift for good.</span>
        </div>
      )}
    </section>
  );
}
