# Player reports, 2026-12-05 to 2026-12-09

Discord bug reports and suggestions. The bugs are fixed on main, uncommitted. The suggestions wait on
the owner: each has a recommendation and a rough size (S an hour or two, M a day, L a stage).

## Bugs

| Report | Who | Cause and fix |
| --- | --- | --- |
| Cast counts show long fractions ("693.9499999999992 casts") | Zero-Cold | Some casts count for more than one (Calligraphy, bonuses), so the tally is fractional. The card shows whole casts now. |
| "Their raids will come oftener" | allhailgingging | Now "more often", in all five places. |
| Moonlit Indigo stops partway down a long dialog | 9thsliceofpie | The theme's wash covered only the first screen of a dialog that scrolled. The dialog's contents scroll inside the frame now, so the wash reaches the bottom; the title and Close stay in view. |
| Beast Taming's dot sits right of the level on phones | Belberith | The dot and the level both pushed for the right edge and the level slid to the middle of the row. The dot sits before the level now, and the level stays in line with the others. |
| A dungeon can be entered while travelling | Blackshard | Entering and resuming a dungeon never checked the road; hunting did. Both refuse now with "You are on the road.", as hunting does. Starting a journey already stops a running dungeon. |
| The second belt equips arts above your realm | Laughterer | The second belt never checked the realm rule the first belt uses. The picker refuses them now, and an art already on it stays but does not fire until you reach it; the panel lists which are waiting. |
| Verdant Lance missing from the second path | Adorian | The second belt threw out every path's own ladder strikes (they are marked innate, meant only to keep weapon arts off). Paths that need no weapon, like Five Elements Spellcraft, now offer them. |
| Puppet crafts do not count for sect missions | Archarc | Make missions count what you made; puppets and apprentices added the item but not the tally. They count now. |
| Preserve Materials does nothing in Beast Taming | Xie Yang | The page showed Preserve, but the engine only rolled it for the other crafting professions. Feed now keeps its materials at the shown chance and can make an extra batch past the cap, as promised. Balance: makes feed cheaper; owner to confirm. |
| Soul-nurturing seclusion does not take ticked soul pills | Laughterer, allhailgingging, Chaim | Sealing in for the soul counted as meditating. It counts as soul nurturing now, so ticked incense and soul pills are taken (and meditation-only ones are not). Astral Dao's unity is unchanged. The breakthrough claim is a different thing: breakthrough pills are not keep-up items at all. |
| Lin Tian named as Great Ascension when he is in Body Integration | JOLicorice | The story line had the realm written into it. It no longer names a realm. |
| The +40 craft flame is not in any dungeon | hentaiko | It never existed: flames stopped at +32. Added the Heaven-Forge Flame (+40) to the Arena of the Undefeated (8%) and the Ageless Palace (10%) chests, like the +32 flame. Name, price and rates are placeholders for the owner. A test now checks every flame has a source. |
| Manual tribulation heals as if set to 100% | JOLicorice | Not reproduced: the storm uses your threshold (a test now proves it). Likely cause: a storm heals once after each bolt, bolts are huge, and a pill heals at least 20%, so it looks like "always". The storm page never shows the threshold. Ask JOLicorice which pill and threshold. |
<!-- BUG-ROWS -->

## Suggestions

### Built from the asks (owner chose "the small ten", 2026-12-09)

| Ask | Who | What changed for the player |
| --- | --- | --- |
| Search the No Master job list | Avalon | A "Search jobs or professions" box above the list, and the jobs grouped under their profession. |
| Recipes in unlock order | Belberith | Inside each level band, recipes go lowest level first. The queue's recipe picker still lists the best first. |
| Keep taking apart | hentaiko | A tick, "Take apart every one you hold", beside Study and Take apart. Studying runs once: it gives the item back, so kept going it would teach a recipe forever from one item. |
| Deep Contemplation needs Clarity | JOLicorice | At 0 Clarity Deep is refused with the reason. If Clarity runs out while sitting Deep, you drop to Still, with a line in the log. Offline too. |
| Puppets work at Steady | JOLicorice | Puppets and the apprentice always work at the Steady pace. Your own hands still follow your setting. |
| Minor acupoints fold remembered | JOLicorice | The "N opened" fold on Meridians stays as you left it (kept in this browser). |
| Companion lists hold still | Blackshard | Kindred Spirits and Friends keep the order they opened with while you are on the page; they re-sort on the next visit. Starring a companion still moves them. |
| Challenge all rivals | Atyi | Martial Stage, the slab: "Challenge all N, weakest first". It asks first, fights each in turn and stops at the first loss, then shows one summary. Every rule of a single challenge applies. |
| Iron Mountain Canon | allhailgingging | ×1.3, like the other four element manuals (was ×1.2). |
| Damage a second on art cards | Zero-Cold, allhailgingging | Under the cooldown: "38% of your attack a second (28% before mastery)". Damage arts only; a finisher counts its base, not what it gains from Focus. |

### Built on the owner's word ("add what you recommend", 2026-12-10), save 165 → 166

| Ask | Who | What changed for the player |
| --- | --- | --- |
| Queue "make X" | Alexandregd | Each queued job is Times or Make. Make keeps going until this job has put N in the bag (doubles and extra batches count; what you already held does not); "12 / 50 made". Crafting and gathering start on Make; fights stay Times, with Make once a drop is picked. Offline too. Not for dungeons, mission crafts or a batch plan's feeder crafts. |
| Manual crafting in its own slot | JOLicorice | Crafting by hand at an abode station is a batch of its own beside your main action: meditation, gathering and fights go on. Only a main action of the same craft waits. Set it down or start another from the station or the skill page. The pill tribulation prompt appears at the cauldron when the batch comes out. Balance: each hand batch is one extra batch, one mini-game each. |
| Fused bodies keep advancing | Harimi | A fused body tempers on to Grade 6. Each grade asks what both halves would have needed, and its trial spends both halves' materials, so fusing early loses nothing and gains nothing. |
| Dao of Cooking unity | allhailgingging | Food heals three times its own amount, up to full health, instead of always to full. |
| Neutral manuals | allhailgingging, Blackshard | A manual with no element gains +0.05 for each element in your root, shown in the breakdown. |
| Child of Heaven | hentaiko | On the birth screen, pick a root grade and element; each "Test again" has a 50% chance to give it. The old once-a-realm Heaven's Favour is gone (save 166 lets a waiting favour go). Balance: with 8 tests a chosen Heavenly Root comes up about 99.6% of the time. |
| Keeper of Legacies | hentaiko | New Life node, 200 imprints: Supreme Inheritance Arts are kept with their mastery, sealed until you reach the realm their trial opened at again. |
| Master of the 3000 Daos | hentaiko | Hidden until 5,000 imprints are invested (the soul shows the count), costs 10,000. Every Sanctuary world not in a slot gives 10% of its bonus, as one line in the breakdown; tending worlds is 1.5× faster. |
| Treasures Under Immortal | JOLicorice | A meter and achievement ("Bearer of the Sixteen") for the Immortal ranking, like Treasures Under Heaven. Needs database migration 043 applied before release. |
| Heavenly Demon | MMJ, Harimi | Achievement and title for a Demon at Nascent Soul or higher with karma −60 or lower. Also in migration 043. |
| Secret-realm odds explained | NorrynNovis | A line under the choices says what the estimate counts and that lifesteal and regeneration do not. Found: the real fight uses the same simulation, so the 0% is more likely stale odds (they are not recomputed when gear, buffs or arts change). |
| Combat Daos and weapon moves rebalanced | allhailgingging, Harimi | Measured over 30 seeds, then retuned: Spear, Shield, Fan, Sword, Soul, Painting, Palm, Fire, Earth, Lightning and Tribulation trimmed; Fist, Staff, Music, Bow, Ice, Karma, Crystal, Water and Blood lifted; stances doubled, stuns hit as well, finishers pay more. Before and after in docs/COMBAT-DAO-SIM.md "Applied". |
| Keep-up list always on | Laughterer | Not built, as recommended: soul seclusion now counts, which was the bug. |

### Large, for a later stage

| Ask | Who | Note |
| --- | --- | --- |
| Conditions for actions ("gambits": on breakthrough take pills A, B; when the queue empties, go into seclusion) | allhailgingging, Shinobi | A rules list like the keep-up list, a few triggers and actions. The player called it low priority. |
| Pop-out windows or several in-game tabs that keep their scroll | allhailgingging | Recipe, shop and puppet pages side by side. Big layout work. |
| Six Paths powers, Guzheng and Go paths, sword companion, soul banner, devouring beast, specialised puppets, armies shown as "Rabbit ×43", secluding with your partner | MMJ, Adorian | New paths and systems. Each is a stage of its own. |
| Variant Fire and Earth roots | allhailgingging | Needs a design for what Earth's variant is. |
