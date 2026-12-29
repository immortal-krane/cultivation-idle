# The bout with staves: held where there is room for it (L1797)

`Scripts/Game/Bystanders.cs` (`Choose`, `Walked`, `Seek`, `Fits`), new `Bystanders.Bout.cs`, new check `LastLandsTour.Bout.cs`. Compiled outside Unity, editor and pack, 0 errors; **not run in the game**. No land build, nothing saved, no words. Off switch: `-noboutfarther` (then it is as before). `-nobystanders` leaves out all of them.

**The fault.** All sixteen lands together have one restaurant, the one in Cinderforge. Before its door lie two rounds of market stalls and the townsfolk's ways between them. Of the 42 spots it tried, 34 lay on somebody's way, 4 beside a stall and only 4 were not level. So nobody could meet the bout anywhere, and easing the slope alone would not have helped.

**How it was measured.** From the lands as they are built for World-e2: the ground, every solid box and trunk, every door and every way of the crowd, read from the tiles, with the game's own tests done over again outside it. The old rule gives 0 of 42 at Cinderforge there too, as in the game.

**What it does.**

- It is held near an inn, a caravan yard or a spirit kitchen too, for one eats there as well. Restaurant and kitchen: seven evenings of ten. Inns: between three and four of ten. Never before the mourners' inn.
- It is looked for along the street and in the open round about, the nearest first: 36 m from the restaurant and the kitchens, 28 m from an inn. It may be turned to any of four sides, and in a narrow place the three who watch stand closer in.
- Under the open sky, in sight of the door, 0.85 m clear of every way, and never where the townsfolk pass on both sides within 7 m, which is the middle of a road.
- The two who fight stand level within 10 cm as before; whoever watches, within 20 cm.

**Houses with a place for it** (before: 0 of these, as only the restaurant counted):

| Land | Houses one eats in | With a place |
| --- | --- | --- |
| Azure Foothills, Cloudrest | 11 inns | 11 |
| Ember Wastes, Cinderforge | the restaurant, 2 inns, 1 caravan yard | 4 |
| Red Dust, city and roads | 14 inns, 6 caravan yards | 19 |
| Mirage Sands | 3 caravan yards | 3 |
| Willowmere | 1 spirit kitchen | 1 |
| Leviathan Coast, Tidewatch | 1 spirit kitchen | 1 |

The other ten lands have no such house (Soul Valley only the mourners' inn). No first choice lies nearer than 5 m to the middle line of a street. Few spots to choose from: Tidewatch 2, one inn in Cinderforge 1, one in Red Dust 1; the rest have two or more.

**Not measured:** the kept places, the people of the tasks and the wild plants, which the game asks about as well; and the lands that World-e3 builds anew may shift a stall or a way. Where nothing is free the log now says how many spots failed for which reason.

**Cost.** Only while it looks, for a few seconds: up to four spots a frame against the ways, or one against the ground. Not measured. Once it is found, as before.

**Look at.** `-only bouts`: one picture in each of the six lands, `lastlands-bout-<land>`; it must say FAIL with `-noboutfarther`. And `last-bystanders` again, whose bout at Cinderforge failed.
