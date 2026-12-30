# The round room under the Inward Circle (c75), for the pack after World-e5

**Waits for the owner:** the name over the way in, "the round room under the Circle". Until that is read, this patch stays out. The room's two lines are not in it: the room says nothing.

By prep-code, after `after-e5-cells`. Written, not compiled. Needs `cavernCircle`, `circleStair`, `circleStairShut` in the kit, and **Soul Valley built again**. Nothing new is saved.

- **Before the thirteenth stone is found:** only turf. The kerb is hidden with everything on it, so it leads nowhere, stops nobody and shows no edge.
- **After:** the turf is gone for good and the kerb with its steps is there. For whoever found the stone long ago, as soon as they come by (the engine is asked for `secret|soulStones`, as for the hollow root).
- **New:** it opens only once they are 4 m away. The stone is searched close by, and otherwise the kerb could rise under their feet and take them down unasked. `SecretFind.apart`; every other find has 0 and opens as before.
- **Place:** 2792 W, 2174 N, coming up towards 199 degrees, away from the ring. By the last report the Circle's middle is 2788 W, 2185 N, its stones stand 9.6 m out, and the thirteenth stone's model stands at 2797 W, 2169 N. So the kerb begins about 10 m from the middle: **close to the ring. To be looked at in the build.**

**Look at:** the spot before the find (nothing may show); find the stone and step back; go in, come out, save below and load; a second account that had found it before; whether the mown spot of the layout gives the turf away.
