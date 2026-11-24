import { PATHS } from '../data/combat';
import type { ProfileCard as Card } from '../data/profileCard';
import { PROFILE_STATUSES } from '../data/profileStatus';
import { RACE_BY_ID } from '../data/races';
import { realmStageName } from '../data/realms';
import type { PathId } from '../data/types';
import { Portrait } from './art/Portrait';

/**
 * A cultivator's profile card, as another player sees it: a portrait drawn from the card's own
 * fields, the name and title, realm, race, path, achievements, and a status from the fixed list.
 * No free text; the bio stays on its owner's device (data/profileCard.ts).
 */
export function ProfileCard({ card }: { card: Card }) {
  const path = PATHS[card.path as PathId];
  const race = RACE_BY_ID[card.race];
  return (
    <div className="card row" style={{ gap: 12, alignItems: 'flex-start' }} aria-label={`Profile of ${card.name}`}>
      <Portrait gender={card.gender} seed={card.name} element={card.element} alignment={card.alignment} size={72} title={card.name} />
      <div className="col" style={{ gap: 2, minWidth: 0 }}>
        <strong>{card.name}</strong>
        {card.title && <span className="muted text-sm">{card.title}</span>}
        <span className="text-sm">{realmStageName(card.realm, card.stage)}</span>
        <span className="muted text-sm">
          {race?.icon} {race?.name} · {path?.name ?? 'An unknown path'}
        </span>
        <span className="muted text-sm">{card.achievements} achievements</span>
        {card.status !== null && <span className="text-sm">{PROFILE_STATUSES[card.status]}</span>}
      </div>
    </div>
  );
}
