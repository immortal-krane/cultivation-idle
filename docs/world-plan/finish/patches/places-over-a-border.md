# Places that go on over a border

New `Scripts/Game/School.Edge.cs`, one word in `School.cs`. Off switch: `-noedges`.

**The fault.** Which land one is in changes by the 256 m square under one's feet (`TileStreamer`), at once. `School` then lets go of all places of the land one came from. Where a place goes on over the border, its people, things and marks on the far side cannot be used. Found by reading the code and by measuring the layout; nobody has tried it with the keys yet.

| Place | On the neighbour's side |
| --- | --- |
| Red Dust, Dust Devils' Parliament | 2 of 5 things (the pan, the rings) and 5 of 22 marks |
| Venom Jungle, Rustwater | 8 of 25 marks |
| Kunlun, the Rope Basket Library | 5 of 17 marks |
| Azure, the Azure Seclusion | 3 of 13 marks |
| Willowmere, the Shrine of the Whisker | 3 of 22 marks |
| Coast, the Broken Oar | 1 of 3 marks, over open sea |

In the first pack's tour somebody was set down on the far side at four places, and nothing was known of them there: the Ford-keepers' Rest, Keelrest, the Envoys' Tomb and the Shrine of the Whisker.

**What it does.** While one is inside a place (its `reach`), its own land's places stay. Outside it the neighbour's come, as before.

**What stays.** Whoever comes from the neighbour's side finds the place only once they have crossed the border.

**Look at.** Stand at Dust Devils' Parliament, 3033/-2314, coming from the north (the border runs at north -2304): the pan still answers. Walk on south out of the place: the Battlefield's places come in.

**State.** Applies together with the shown things, the carts and the tour. Compiles with the first set, by prep-code (28 Dec), under the name `StillHere`. **Not run.**
