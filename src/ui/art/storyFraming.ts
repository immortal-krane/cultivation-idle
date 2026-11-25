/**
 * Where each story painting's subject sits, for the few screens that crop it (StoryWindow.tsx,
 * story.css).
 *
 * The story's paintings are 1536×1024, and nearly all of them hold two figures across the full
 * width: the cultivator's back on one side and whoever they face on the other, with faces in the
 * upper half and letters, hands and cups lower down (reviewed 2026-11-25, all 146). So the
 * painting gets its own space above the words and is only cropped when the crop is small (story.css
 * allows at most about a seventh of either side); anywhere it would cut more, the whole painting
 * is shown. These points choose which seventh goes when it does. Not listed: 50% 38%, faces high.
 *
 * Keyed by beat id; a cultivator-specific painting (`<beat>-female`) shares its beat's point.
 */
const LOW = '50% 62%'; // a letter, a ledger, a hand held out: the thing in the hands is the scene
const HIGH = '50% 18%'; // a face or a throne near the top edge

export const STORY_FOCUS: Record<string, string> = {
  // Read or handed over
  a2_spy_letters: LOW,
  a2_journal_1: LOW,
  a2_journal_2: LOW,
  a2_journal_last: LOW,
  a4_decree: LOW,
  a4_letter: LOW,
  a4_partner: LOW,
  ep_lostMaster: LOW,
  ep_linglong_sold: '40% 62%',
  lostMaster_2: LOW,
  lostMaster_5: LOW,
  debt_4: LOW,
  debt_5: LOW,
  burnedVillage_2: LOW,
  burnedVillage_5: '40% 58%',
  burnedVillage_5b: '50% 58%',
  dyingSibling_1: '50% 56%',
  stolenRoot_3: LOW,
  stolenRoot_4: LOW,
  // A face close under the top edge
  a1_jiang: HIGH,
  a2_war_front: HIGH,
  a2_wuhen_fate: HIGH,
  a3_lin_tian: HIGH,
  a4_end_throne: HIGH,
  a4_sovereign: HIGH,
  a4_wuhen: HIGH,
  debt_3: HIGH,
  lostMaster_1: '40% 12%',
  prophecy_5: '50% 24%',
};

export const storyFocus = (beatId: string): string => STORY_FOCUS[beatId] ?? '50% 38%';
