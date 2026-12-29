# By the way: tea is served, and the checks look the right way (L1797 and the shows by the road)

For World-e4. `Scripts/Game/Bystanders.cs`, `Bystanders.More.cs`; the checks `LastLandsTour.Bout.cs`, `.ByTheWay.cs`, `.Strange.cs`. Compiled outside Unity over World-e3 and the six other `e4-` patches, editor and pack, 0 errors; **not run in the game**. No land build, nothing saved, no words.

**The one fault of the game: nobody could ever be served tea.** It was looked for before a tea house, at a table within 15 m of its door. Read from the built lands: the only tea house has its nearest guests 24 m off, the restaurant 39 m. But tea sellers stand in the markets of Cloudrest, Cinderforge and Red Dust City with guests at tables 4 to 7 m away. Now somebody who helps at such a stand carries the pot out, pours, and goes back. Reckoned from the built lands there are 3, 4 and 8 free places for it. Off switch: `-noteastands`.

**The rest were faults of my checks:**

- `bouts`, and the ribs in `bytheway`: the camera stood right before the ones still to come, and nobody appears while they are in sight. The check now looks round until all are there.
- the well: they do walk off, but one passes whoever came and stays in sight for a long way. The check looks round here too, up to a minute.
- the quarrel: it only tried the first of three places on that road, the one that has no level ground. Two others have plenty. The check goes on to the next.
- `strange` (not played yet) looked for the hurt porter in the Foothills, which have no road from town to town, and would have failed. It now looks in Red Dust.
- Pictures: from in front, not from behind the cultivator, and not from inside a house.

**To play:** `-only bouts -shots`, `-only bytheway -shots`, `-only strange -shots`. Look at `bytheway-tea-azureFoothills`, `bytheway-tea-redDust` and the two `-poured`: the pot over the table, nobody standing in a guest.
