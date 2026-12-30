# Words to read: when a land's terror is gone

For the owner. **Nothing here is in the game.** Say yes, or change any line.

Each land has one named terror, beaten once in a life. The Fallen Battlefield and Cloudpiercer already say something afterwards. These are the other fourteen. Each gets two lines, shown once: what somebody in its towns says, and what stands at the empty lair. None of the main story is in them.

| Land and terror | In the town | At the empty lair |
| --- | --- | --- |
| Azure Foothills, Greymane | "New moon tonight. My brother is walking home by it. Nobody told him he could. Nobody told him he couldn't." | The den behind the falls. It smells of old wolf, and less than it did. |
| Willowmere, Mud-Jaw | "The ferry sits higher in the water, my father says. It doesn't. He just looks down less." | The deepest bend. The river goes over the old ferry, and nothing comes up from it. |
| Blackwind Marsh, Old Sunken-Eye | "My grandmother's sword took that eye. We never got the sword back. You can stop looking for it, she says." | The drowned shrine. A frog is calling in it. None would have, before. |
| Red Dust, Red Ledger | "I had a page in that book. I had been wondering what I owed." | The gutted watchtower. Nobody is adding anything up. |
| Ember Wastes, the Cinder Widow | "The ash came down white this morning. It has been grey since I was born." | The crater still burns. Nothing lies beside it. |
| Frostpeak, Whitefang | "First thaw, and I left the shutters open. My wife got up and closed them. Habit." | The ice cave above the last cairn. Your breath is the only breath in it. |
| Kunlun, the Hollow Swordsman | "They say the robe came down like washing off a line. I hope whoever wore it felt that." | The broken hall. No sword is drawn when you step in. You notice you had been waiting for it. |
| Mirage Sands, the Thirst That Walks | "Full skins, five mornings running. I keep getting up in the night to look." | The tomb mouth. Your water skin is as heavy as when you came. |
| Leviathan Coast, the Tide That Remembers | "The boats go over the trench now. The old men still take their hats off." | Off the black sand the water comes in, goes out, and does not wait. |
| Soul Valley, the Weeping Magistrate | "My uncle was sentenced there, after he died. We burned him a letter to say he can go home." | The ruined yamen. The bench is empty, and the qi still runs the wrong way. |
| Venom Jungle, Nine-Sting Grandmother | "The little ones still sting. They don't seem to know what for." | The hollow tree. Small things move in the bark, and now they are coming out. |
| Thousand Isles, Grandfather Reef | "I have drawn the chart again. It is the first one I have had to draw only once." | The island is where the chart says it is. It was there yesterday, too. |
| Ghostlight Fens, the Bride of the Lanterns | "Somebody left a red cord on the causeway. We have all agreed not to ask who." | The lights are still here. Nobody stands at the edge of them. |
| Southern Wilds, Antler-Crown | "No axes in the eastern grove. Nobody made it a rule. You go and stand there and see if you want to." | The stump of the eldest tree. No tracks go round it this morning but your own. |

## How they would go in

- Two beats for each land in `Stories.Book.cs`: `spoke = "towns"` and `site = "terror_<land>"`, both with `needs = "lair|terror_<land>"`. No new code, and nothing new in the save.
- A land's older line at the lair must not speak on the same visit. Three have one now: Mirage Sands (noon), Venom Jungle (small things "all of them going in") and Southern Wilds (the tracks round the stump). Each of the three needs `unless` added. A player who has already heard one hears the new one later.
- The words come from the tales, not from the built places. Whoever puts them in looks at each lair first, to see that nothing there says otherwise.
- **They are for this life.** The terror comes back in the next life, and so should the older lines.
