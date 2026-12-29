# No green stones in dry, burnt and cold lands

Seen in World-e3 by the mines of Red Dust, Ember and the Battlefield: `mine-yard-stones` took the mossy boulder away, but moss is painted into the picture of every stone (`rock1`, `rock2`, `rock3`), so the yards are green still.

`LandLoose.cs`, on top of `land2-code`: a land with a `"stone"` colour gets a picture of its stones without the moss (light and dark only, made once by the builder from the stones' own picture, in `Built/Common/Stones`), and the land's colour goes on that. New `"stone"` in the plans of Red Dust, Ember, the Battlefield, Frostpeak and Kunlun, each near its own rock. The Sands had one and lose their green too.

**Goes on** after `land2-code` and the five `land2-` patches. **Needs** those lands built. **Off:** take `"stone"` out of the plan. No words, nothing saved, no place moved. It holds for all the wild stones of the land, not only for the mines.
**Look at** `under-<land>-mine-mouth`, wild stones in Frostpeak and Kunlun, the lone stones of the Sands: no green, not too light, still light and dark on them.
**State:** compiled outside Unity with the whole set, not built. The picture is only seen as a flat preview.
