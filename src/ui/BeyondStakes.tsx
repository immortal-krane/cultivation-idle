import { PHYSIQUES } from '../data/roots';
import { raceOf } from '../data/races';
import { realmTitle } from '../data/realms';
import type { EquipSlot } from '../data/types';
import { QUICKENINGS, type Quickening } from '../engine/systems/beyond';
import { defyPreview, forgePreview, quickenPreview, rootRewritePreview, THRONE_NOT_KINGDOM } from '../engine/systems/beyondStakes';
import { describeModifier, duration, pct } from './format';
import { useGame } from './useGame';

// The Foundations audit, 8 Dec 2026: what each Beyond Heaven choice changes, said before the press
// (engine/systems/beyondStakes.ts). Small lines dropped into the panels on BeyondDaos and BeyondHeaven.

/** Under the Dao Throne's heading: it is not a mortal kingdom's throne. */
export function ThroneNotKingdom() {
  return <span className="muted text-sm">{THRONE_NOT_KINGDOM}</span>;
}

/** Under the defy checkbox: what the next storm does differently, with the real storm's numbers. */
export function DefyStakes() {
  const game = useGame();
  const p = defyPreview(game);
  if (!p) return <span className="muted text-xs">No storm waits on your next breakthrough, so there is nothing to strike back at yet.</span>;
  const on = game.state.beyond.defy;
  const softer =
    p.softerFrom === null
      ? `none of its ${p.bolts} bolts lasts long enough to come softer`
      : `from bolt ${p.softerFrom} each comes softer than heaven would have sent, the last at ${pct(p.lastShare)}`;
  const more = p.totalShare - 1;
  const worse = p.plain.survived && !p.defied.survived;
  const stand = (r: { survived: boolean; hpPct: number }) => (r.survived ? `stand with ${r.hpPct}% vitality` : 'fall');
  return (
    <div className="col" style={{ gap: 2 }}>
      <span className="text-sm">
        {on ? 'Defying' : 'If you defy'} your storm to {realmTitle(p.targetRealm)}: its first bolt strikes {pct(p.firstHarder)} harder, and {softer}.{' '}
        {more >= 0 ? `In all, ${pct(more)} more lightning` : `In all, ${pct(-more)} less lightning`} than sitting through it.
      </span>
      <span className={`text-sm ${worse ? 'danger-text' : p.defied.hpPct < p.plain.hpPct ? 'warning-text' : 'muted'}`}>
        At an average storm you {stand(p.defied)} defying it, and {stand(p.plain)} sitting through it.
      </span>
      <span className="muted text-xs">Stand to the end defying it, and heaven leaves a {p.reward} behind.</span>
    </div>
  );
}

/** In the root fold: what the rewritten root keeps and lets go, and the manual and bodies it moves. */
export function RootRewriteStakes() {
  const game = useGame();
  const p = rootRewritePreview(game.state);
  if (!p) return null;
  const kept = p.kept.map((e) => `${e.element} ${e.purity}`).join(', ');
  return (
    <div className="col text-sm" style={{ gap: 2, marginBottom: 6 }}>
      <span>
        Your {p.fromGrade} becomes a {p.toGrade}: {kept || 'no element'} kept, {p.letGo.element} {p.letGo.purity} let go.
      </span>
      {p.manual && (
        <span className={p.manual.toMult < p.manual.fromMult ? 'warning-text' : 'muted'}>
          Your {p.manual.name}: ×{p.manual.fromMult.toFixed(2)} becomes ×{p.manual.toMult.toFixed(2)} ({p.manual.to}).
        </span>
      )}
      {p.bodies.map((b) => (
        <span key={b.name} className={b.toPct < b.fromPct ? 'warning-text' : 'muted'}>
          {b.name}: {b.toPct === 0 ? `sleeps (now ${b.fromPct}% of its strength), until your root holds its element again` : `${b.fromPct}% of its strength becomes ${b.toPct}%`}.
        </span>
      ))}
    </div>
  );
}

/** In the race and physique folds: what you were born with, which the rewrite lets go. */
export function BirthRewriteStakes({ kind }: { kind: 'race' | 'physique' }) {
  const s = useGame().state;
  if (kind === 'race') {
    const r = raceOf(s);
    return (
      <span className="muted text-sm">
        Rewriting lets go of the {r.name}&rsquo;s gift ({r.strength}) and its price ({r.cost}); the new race&rsquo;s are yours from birth. Hover a race to see its gift.
      </span>
    );
  }
  const now = PHYSIQUES.find((p) => p.id === s.player.physique);
  return (
    <span className="muted text-sm">
      {now ? `Rewriting lets go of the ${now.name} (${now.description}); the new one is yours from birth.` : 'You were born with no special physique; the one you choose is yours from birth.'} Forged bodies stay as they are. Hover a physique to see it.
    </span>
  );
}

/** Beside a tempering button: what one more tempering adds to the piece worn there. */
export function ForgeStakes({ slot }: { slot: EquipSlot }) {
  const p = forgePreview(useGame().state, slot);
  if (!p || !p.lines.length) return null;
  return (
    <span className="muted text-xs" style={{ flexBasis: '100%' }}>
      {p.level} → {p.next} of {p.max}: {p.lines.map((l) => `${describeModifier(l.key, l.from)} → ${describeModifier(l.key, l.to).split(' ')[0]}`).join('; ')}. Kept by the place if you change the {p.item}.
    </span>
  );
}

/** Under the steps outside time: how long, until when, and what keeps its pace. */
export function QuickenStakes() {
  const game = useGame();
  const now = Date.now();
  const p = quickenPreview(game.state, 'cultivation', now);
  if (!p) return null;
  const until = new Date(p.until).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const names = (Object.keys(QUICKENINGS) as Quickening[]).map((k) => QUICKENINGS[k].name.toLowerCase());
  return (
    <div className="col" style={{ gap: 2 }}>
      <span className="muted text-xs">
        Pick one of {names.join(', ')}: it runs twice as fast until {until}, and the other two keep their pace. You keep not ageing either way.
      </span>
      {p.replaces && (
        <span className="warning-text text-xs">
          {p.replaces.name} still has {duration(p.replaces.sec)} left; stepping out again ends it for the new one.
        </span>
      )}
    </div>
  );
}
