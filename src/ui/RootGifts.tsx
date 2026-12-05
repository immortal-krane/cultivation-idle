import { ELEMENT_INFO, giftShare, MASTERY_DAMAGE, MASTERY_RESIST, ROOT_GRADES, rootBinding, rootTime } from '../data/roots';
import { averagePurity, masteredElements, rootCount, rootGiftSources, rootTalent } from '../engine/systems/character';
import { CHAOS_PACE_ROOTS, CHAOS_TALENT } from '../data/namedRoots';
import type { SpiritRoot } from '../engine/state';
import { ModifierList } from './components';

/**
 * What a root of this many elements costs and gives (data/roots.ts): one root is the pace itself and
 * one strong gift; every extra root is slower and harder to break through with, and gives more,
 * smaller gifts and a deeper foundation.
 */
export function RootGifts({ root, chaos = false }: { root: SpiritRoot; chaos?: boolean }) {
  const n = rootCount(root);
  const share = giftShare(n);
  // An awake Chaos Root cultivates and binds its five as three, and weighs as its own talent (data/namedRoots.ts).
  const bound = chaos ? CHAOS_PACE_ROOTS : n;
  const time = rootTime(bound);
  const talent = chaos ? CHAOS_TALENT * (0.5 + averagePurity(root) / 100) : rootTalent(root);
  const mastered = masteredElements(root).map((e) => ELEMENT_INFO[e].name).join(', ');
  return (
    <details className="root-gifts">
      <summary className="text-sm">
        {n === 1
          ? 'A single root: the full pace, and one strong gift'
          : `${n} roots${bound < n ? `, moving as ${bound}` : ''}: every stage takes ×${time} as long, for ${n} smaller gifts`}
      </summary>
      <div className="col text-sm" style={{ gap: 6, marginTop: 6 }}>
        {n > 1 && (
          <div className="muted">
            Breakthroughs −{Math.round(rootBinding(bound) * 100)}%, with more roots to bind into one.
          </div>
        )}
        <div className="muted">
          Mastery of {mastered}: blows of {n === 1 ? 'that element' : 'those elements'} land {Math.round(MASTERY_DAMAGE * share * 100)}% harder, and hurt you{' '}
          {Math.round(MASTERY_RESIST * share * 100)}% less.
        </div>
        {rootGiftSources(root).map((g) => (
          <div key={g.source}>
            <span className="gold">{g.source}</span>
            <ModifierList modifiers={g.modifiers} />
          </div>
        ))}
        <div className="muted">
          Grade talent ×{talent.toFixed(2)} ({chaos ? 'Chaos Root' : ROOT_GRADES[root.grade].name}, with purity): it counts at the Heavenly Gates and in how fast your children
          grow. Your own cultivation pace comes from the number of elements and their purity.
        </div>
      </div>
    </details>
  );
}
