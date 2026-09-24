import { useState } from 'react';
import { auctionOpen, daysUntilAuction } from '../../engine/systems/auction';
import { isTravelling, travelDaysLeft } from '../../engine/systems/map';
import { here } from '../../engine/systems/settlement';
import { dailyTaskProgress } from '../../engine/systems/time';
import { PageGlyph } from '../art/Art';
import { PageHeader } from '../components';
import { useGame } from '../useGame';
import { AlmanacPanel } from './AlmanacPage';
import { AuctionHall } from './AuctionPage';
import { TravelPanel } from './MapPage';
import { SettlementPanel } from './SettlementPanel';
import { WorldEventsPanel } from './WorldEventsPage';

/**
 * The world outside your own cultivation, in one place.
 *
 * It used to be four sidebar entries that never said they were about the same thing: a map with
 * nobody on it, an auction hall that floated free of geography, a calendar, and a list of events
 * happening somewhere unspecified. They are all answers to "where am I and what is going on out
 * there", so they are one page, and the first tab is the only one that matters most days — the
 * place you are standing in, and what is open in it.
 */

type Tab = 'here' | 'travel' | 'auction' | 'events' | 'almanac';

export function WorldPage() {
  const game = useGame();
  const s = game.state;
  const [tab, setTab] = useState<Tab>('here');

  const town = here(s);
  const travelling = isTravelling(s);
  const open = auctionOpen(s);
  const claimable = s.daily.tasks.filter((t, i) => !t.claimed && dailyTaskProgress(s, i).done).length;

  const where = travelling
    ? `On the road · ${travelDaysLeft(s)} days left`
    : town
      ? town.name
      : 'Out in the wild';

  const tabs: [Tab, string][] = [
    ['here', travelling ? 'On the road' : town ? town.name : 'Where you are'],
    ['travel', 'Travel'],
    ['auction', open ? 'Auction · open' : `Auction · ${daysUntilAuction(s)}d`],
    ['events', 'Events'],
    ['almanac', claimable > 0 ? `Almanac · ${claimable}!` : 'Almanac'],
  ];

  return (
    <div>
      <PageHeader
        icon={<PageGlyph name="map" size={32} />}
        title="The World"
        subtitle="Eight regions, six settlements and roads between them that take days. What you can hunt, what grows under your feet and whether anything at all is open depend on where you actually are."
      >
        <div className="col" style={{ alignItems: 'flex-end', gap: 2 }}>
          <span className="gold text-lg">{where}</span>
          <span className="faint text-xs">💠 {s.spiritStones.toLocaleString()} spirit stones</span>
        </div>
      </PageHeader>

      <div className="tabs" role="tablist" aria-label="World sections">
        {tabs.map(([id, label]) => (
          <button key={id} role="tab" aria-selected={tab === id} className={tab === id ? 'active' : ''} onClick={() => setTab(id)}>
            {label}
          </button>
        ))}
      </div>

      {tab === 'here' && <SettlementPanel />}
      {tab === 'travel' && <TravelPanel />}
      {tab === 'auction' && <AuctionHall />}
      {tab === 'events' && <WorldEventsPanel />}
      {tab === 'almanac' && <AlmanacPanel />}
    </div>
  );
}
