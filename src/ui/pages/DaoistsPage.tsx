import { PageGlyph } from '../art/Art';
import { PageHeader } from '../components';
import { FriendsPanel } from '../FriendsPanel';
import { HeavenlyRanking } from '../HeavenlyRanking';
import { SectRanking } from '../SectRanking';
import { usePageTab } from '../usePageTab';

/**
 * Fellow Daoists: the other players. The Heavenly Ranking with its duels, and your friends with the
 * gifts between you. They were tabs on the Martial Stage beside the game's own rivals and slabs; a
 * player asked for what is online to stand apart (ElOP), and it does now.
 */

type Tab = 'ranking' | 'sects' | 'friends';

const TABS: [Tab, string][] = [
  ['ranking', 'Heavenly Ranking'],
  ['sects', 'Sects'],
  ['friends', 'Friends'],
];
const TAB_IDS = TABS.map(([id]) => id);

export function DaoistsPage() {
  const [tab, setTab] = usePageTab<Tab>('daoists', TAB_IDS, 'ranking');
  return (
    <div>
      <PageHeader
        icon={<PageGlyph name="daoists" size={32} />}
        title="Fellow Daoists"
        subtitle="Other cultivators walking the same road: real players, by the names they chose. Where you stand among them, and the friends who send you something now and then."
      />
      <div className="tabs" role="tablist" aria-label="Fellow Daoists sections">
        {TABS.map(([id, label]) => (
          <button key={id} role="tab" aria-selected={tab === id} className={tab === id ? 'active' : ''} onClick={() => setTab(id)}>
            {label}
          </button>
        ))}
      </div>
      {tab === 'ranking' && <HeavenlyRanking />}
      {tab === 'sects' && <SectRanking />}
      {tab === 'friends' && <FriendsPanel />}
    </div>
  );
}
