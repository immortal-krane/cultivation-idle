# A tree of its own for the Root Sage (Southern Wilds, 30 December 2026)

`sage-tree.patch`, on top of `lair-tree-and-throne-2.patch`. One new kit model, `sageTree`: the hollow tree as it is, without the black doorway, the green lamp and the ring of stings over the way in. Those three belong to the Jungle's Grandmother and her hall.

**Why:** the Wilds use the Jungle's model. Now that one can walk in, a black doorway stands at the back that leads nowhere, and the place's own words say "The fold is a door. Nobody made it."

**Nothing of the place stands in the way** (from `shared/world/spots/southernWilds.json`): all of it lies in front of the tree. The nearest is `sit`, where the lessons are heard, 38.6 m from the middle; the bark one lays a hand on 38.9 m; the Sage 39.2 m. The roots end at 19.1 m, solid and drawn, and outside the trunk they have not moved.

**To do:** put it into the kit (it lies in the sessions' notes folder under `kit-after-e5`; or `build.py -- --set wildwood --keep-sheet`, no new colour), and write `"model": "sageTree"` in the place's entry in `southernWilds.json` before the land is built.

**Built in Blender on 30 December, 05:45**, looked at beside a person: the same 47 solid parts as the Jungle's tree, one walks in and out again, and nothing stands in the hollow. 12,418 triangles. Not seen in the game.
