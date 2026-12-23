# Grass trial round Cloudrest (draft on paper, 2026-12-22)

**Agreed by the owner:** a trial with three free Poliigon ground textures. **Not agreed:** using them in all lands.
**This trial:** grass only, within Cloudrest's reach. Soil and sand wait. It is separate from the last build round and starts only when the coordinating session says the owner has finished playing. Nothing here is applied, compiled or seen in the game.

## What the ground is today
- The lands are built by `FoothillsBuilder.Layers` (line 169) and `LandBuild.cs:97`, not by `WorldBuilder.Layers`, which makes the old single scene. Grass and meadow are 64 px flat colours (`#66843f`, `#97a95c`) on 5 m tiles.
- All tiles of a land share the same four layers and one material, `Ground.mat`. So a new grass **layer** would change the whole of the Azure Foothills, not only Cloudrest.
- The Foothills have no colours of their own in `LandTint`: what one sees is the layer's colour.

## The idea
**Leave the layers alone. Let the ground's shader lay the photo's grain over the colour that is already there**, in a circle round the town.
- The photo is not used as a colour. A script turns it into one grey picture of light and dark, whose average changes nothing. So the grass keeps the land's own green, and the painted look of the buildings beside it.
- One number in `Ground.mat` turns it on. At 0 the ground is exactly today's. Other lands stay at 0.

## Made from the photo (`turf.py` or a small node script, run by hand)
From `unity/out/poliigon/FlatGrass`, colour and normal, 1K. Into `Assets/World/Bought/`:

| File | How |
| --- | --- |
| `turf.png`, grey, read as linear | light and dark of the colour, divided by its own blur (24 px, 6 cm), so that the yellow and brown blotches go; softened by 1.5 px; 0.5 means "no change" |
| `turfNormal.png` | the photo's normal, softened the same way |

**Tried on the picture itself, outside the game:** the photo's blotches wider than 10 cm are what repeats. They fall from 2.2 % to 0.5 % of its brightness. At half strength the grain is soft: 98 of 100 points lie between 0.83 and 1.24 times the land's colour. From straight above, 10 m across, that is very quiet. It may need to be stronger: start at 0.5 and also look at 0.8.

## In `GroundTerrain.shader`, before `LandGround` (draft)
```hlsl
// Properties: _Turf ("Turf", 2D) = "linearGrey", _TurfNormal ("Turf normal", 2D) = "bump", _TurfHow ("strength, normal, radius, fade", Vector) = (0,0,0,0)
half turf = _TurfHow.x > 0 ? (splat.r + splat.g) * (1 - smoothstep(_TurfHow.z, _TurfHow.z + _TurfHow.w, length(IN.positionWS.xz))) * (1 - smoothstep(12, 40, distance(IN.positionWS, _WorldSpaceCameraPos))) : 0;
if (turf > 0.01)
{
    float2 a = IN.positionWS.xz / 2.5, b = mul(float2x2(0.8, -0.6, 0.6, 0.8), a) * 0.73 + 0.37; // twice, turned and larger, so that no square shows
    half pick = smoothstep(0.35, 0.65, SnowNoise(IN.positionWS.xz * 0.35));
    half grain = lerp(SAMPLE_TEXTURE2D(_Turf, sampler_Splat0, a).r, SAMPLE_TEXTURE2D(_Turf, sampler_Splat0, b).r, pick) * 2;
    diffuse.rgb *= lerp(1, grain, turf * _TurfHow.x);
}
```
- 2.5 m is the photo's real size. Cloudrest stands at the world's 0, 0, so the circle needs no centre: radius 290 (the town's `reach`), fading out over 90 m.
- From 12 to 40 m off it fades to today's flat grass, as the earth layer does. That is the main guard against repeating, and it costs nothing far away.
- The normal comes second, at low strength, only if the grain alone looks flat. It must be turned with the second reading.
- To check when written: names inside URP's own terrain buffer; that `sampler_Splat0` repeats; that the texture's `linearGrey` default gives 0.5.

## If the files are missing
Two safeguards, both of which give today's ground:
1. The builder looks for `turf.png` (as `Layers` does for the dirt road). Not there: `_TurfHow` stays 0, and one line in the report says so.
2. If a built material points to a file that is gone, the shader's default grey means "no change".

## Keeping the files off GitHub (before any copy goes into `Assets`)
1. Add to `unity/.gitignore`:
   ```
   # Bought textures and everything made from them: their licence bans sharing the files, and this repo is public
   AscendantDaoSteam/Assets/World/Bought/
   AscendantDaoSteam/Assets/World/Bought.meta
   ```
2. `git check-ignore` must answer for `Bought/turf.png`, `Bought/turf.png.meta` and `Bought.meta`. The same rule, tried from a scratch file without touching the repo, caught all three and let `World/Materials/` through.
3. Commit the rule. Only then copy.
4. Before every commit of the trial: `git ls-files unity/AscendantDaoSteam/Assets/World/Bought` must print nothing, and nothing from it may be staged by force.

- Built lands (`World/Built/`) and packed games (`Builds/`) are ignored already.
- In the game: only as a texture used by `Ground.mat`, so it is packed. Never in `StreamingAssets`, which ships loose files.
- No flat picture of a texture goes into this folder, which is on GitHub. Pictures of the game are fine.
- The main PC alone has the files. A build on the laptop gets today's flat grass.

## Before and after
The same packaged game, the same spots, twice, with `ViewTour`: once with `_TurfHow` 0 and once on. A start option for the tour (`-turf 0`) saves a second pack. Save the list as `views/turf.txt`:
```
turf-gate       stand 0 215 0 0 6 6.5 hour=10
turf-square     stand 38 2 0 270 9 6.5 hour=10
turf-square-r   stand 38 2 0 270 9 6.5 hour=10 weather=rain
turf-outside    eye 0 330 1.7 180 -8 0 hour=10
turf-feet       eye 0 330 1.7 180 -45 0 hour=10
turf-low-sun    eye 0 330 1.7 180 -8 0 hour=17
turf-air        eye 0 330 60 180 -40 0 hour=10
turf-far-land   eye 1249 -249 2 59 -8 0 hour=10
```
The first three spots have been used before. The `turf-outside` ones are chosen from the plan and must be moved if they do not show grass. `turf-far-land` lies outside the circle and must come out the same in both.

## It passes when
- the grass has something in it at one's feet, and still looks painted beside the houses;
- no square or stripe repeats, on foot or from the air, and the circle's edge cannot be seen;
- the green is the same green from 40 m on, and `turf-far-land` is the same picture;
- the grass blades standing on it still fit it;
- the frame time in those views stays within 0.3 ms;
- a build without the files gives today's ground, without an error.

Then the owner looks at the pairs and decides. Any other land, the soil or the sand is a new question.

## Order, once allowed
Ignore rule and check; make the two pictures; shader and builder; build the Azure Foothills alone; pack; both rounds of pictures; measure; show the owner. If the answer is no, the property, its few lines and the folder go, and nothing else has changed.
