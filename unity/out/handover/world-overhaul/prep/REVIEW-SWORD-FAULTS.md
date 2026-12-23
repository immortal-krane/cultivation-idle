# The flying sword and the thin blade: `feet-on-sword.patch`, `thin-blade.patch` (`8585beb7`)
By `cleanup-1-4`, 2026-12-23. Faults 3 and 5 of `SECOND-LOOK-A1-A5.md`. By reading, with the sword measured from its model (`gear/jian.gltf`). The author compiled both in a private copy; I compiled and ran nothing. **Verdict: both cleared.** One small mend is advised for the blade, one thing is to be looked at in flight.

Both go on today's files, alone and one after the other, and `mine-ore` goes on after them.

## Feet on the sword
- **The height is right.** The steel is 3.4 cm by 7.5 mm, the hilt 3.4 cm thick, and both have the same middle. Hung by the steel's own top, the blade lies where the feet are asked to stand.
- **`Bend` is right.** The shift is worked out in the blade's own frame without the spin it rises with, turned back, and eased in. The body leans a little more than the blade (3 degrees at the most), which moves a boot's end by about half a centimetre. The clip sets the bones afresh every frame, so nothing adds up.
- **The check measures in the blade's own frame**, so leaning and banking do not upset it.
- **Look at: a small hop.** While the sword comes up under them it starts half a metre high, and the feet now go to it: they rise about 13 cm and come down again, in 0.4 s stepping on and 0.25 s stepping off. Stepping on, that may look good. On landing it may look like a twitch. If it does, aim the feet at where the blade ends and not at where it is on its way.

## The thin blade
- **The steel is found rightly:** 50 cm long against 19 cm for the next part. The importer fills each part's bounds from the file, or has Unity work them out.
- **The sum fits this blade.** Its section is a diamond, so its width on the picture is the larger of the two sides and not both added. It therefore grows without a jump.
- **Depth is safe.** The steel is laid in the solid world first, before the ink reads the depth. The second drawing uses the same mesh, place and shader, so it lies at the same depth. It does not matter whether the second one writes depth: it is there already.
- **The copy under the feet** makes its own second material and clears it away itself.
- **Nothing is saved into a scene:** the part is added only while the game runs, so the patch comes out clean.
- **Advised mend: draw it before the water.** The second steel has the same place in the order as the water (3000). Drawn nearer than the water's middle, it goes on after it, and a blade held under the surface would shine through undimmed. With `renderQueue = (int)RenderQueue.Transparent - 10` it is still after the ink and the grass, and always before the water. Not needed for the pack.
- The rival in the sparring check gets it too, as they are a `Walker`. No harm.

## After the pack
The gaits check with pictures (`-savecheck gaits … -shots`, the whole line is at the top of `GaitTour.cs`): "both feet on the blade" must say PASS for both bodies. Pictures: `gaits-*-flight-*`, `gaits-*-way-back-0` to `-3`, and one of the landing. The blade also once at night and once on the lighter setting.

## Mended (`b8edda5d`)
Both notes are taken in, and I read the changed lines: the second steel is drawn before the water, and the feet aim at where the blade comes to rest, so the hop is gone. **Both stay cleared; use these versions.** They go on today's files, and all three (`mine-ore`, `thin-blade`, `feet-on-sword`) go on one after the other.

# The checks hold the camera: `checks-hold-camera.patch` (`7910e847`, row 11)
By `cleanup-1-4`, 2026-12-23. By reading; I compiled and ran nothing. **Cleared, nothing to mend.**
- **The tilt is safe, as the author thought.** The check is made right after the scene has loaded, and its `Start` runs up to its first wait before the camera's first `LateUpdate`. The mouse never gets a frame, so the tilt begins at 16 degrees.
- **It lasts the whole run.** Nothing sets it back, and no `-savecheck` run loads the scene again, which would bring a new camera.
- **Every tour is covered:** all of them are started further down in the same `Start`.
- **No check needs the mouse's movement:** the ones that use a mouse queue only its buttons. Turn and tilt set by number work as before.
- **Ordinary play is not touched:** the script is made only with `-savecheck`.
- It goes on after `mine-ore`, `thin-blade` and `feet-on-sword`, and on today's files alone.
