# Reviews of the insides, by cleanup-1-4

"Cleared" here means **the plan may be built in Blender**. Each building is judged again from pictures once built. None goes into the real kit before `insides-great.patch` is in the game.

## 1. Five plans by lands 6 to 8 (`insides-great/plans.md`, `432bb6b1`), 2026-12-22

| Building | Verdict on paper |
| --- | --- |
| `sunPagoda` | **cleared** |
| `buriedCourt` | **cleared** |
| `caravanserai` | **cleared, with change 4** |
| `bellTemple` | **not cleared**: the door cannot be walked to (1), and 2 and 3 |
| `peakPagoda` | **not cleared**: the stair is too narrow (5) |

**Checked:** `plans.py` run again (all ok), its numbers against the recipes in `frost.py`, `dunes.py`, `redland.py` and `cloudland.py`, the game's door and cavern code, and `insides-great.patch` with its guide `insides-great-kit.md`. **Not checked:** anything built, seen or walked in the game.

### To change
1. **Bell temple: nobody can walk to the door.** The head of the first outer stair and the foot of the second almost touch. Their stone cheeks leave 0.21 m between them (corner (-2.5, -16.5) and corner (-2.45, -16.29)); a body needs 0.78. The rail closes the rest from x -3.1. So today one goes straight from stair to stair, and the lower terrace's sides are reached only by flying or by climbing over a cheek and dropping. `insides-great/terrace-check.py` walks it: upper terrace yes, either side no. `plans.py` could not see this, because it starts at the door.
   - **Do instead:** the door in the lower terrace's front, at the ground, left of the stair (x -4 to -14, clear of Kong Jue). The strip behind it, y -15.9 to -11.2, is empty in the plan: make it the entrance hall, then the corridor. The gallery stays, reached by the inner stairs.
   - Leave out the icicles over the door: they hang to about 2.4 m. Keep the floor's 0.3 m from being one step at the very limit: add a low doorstep.
   - The haystack at (-16, -13) stands half in that terrace. Hollow, it would come through into the entrance hall. Keep that corner solid, or ask the Unity side to move it.
2. **Bell temple: boxes for "inside".** One box round everything would also hold the second outer stair, so everybody who climbs to ring the bell would count as indoors. Use several `within` boxes: the lower floor only to z 3.3, the hall and gallery only within the upper terrace's walls (11.2) and to z 6.7.
3. **Bell temple: two room models, not one.** The guide says one a wing: furniture comes in at 18 m, lamps light within 14. Suggested: hall and gallery; corridor and rooms. Doorways to the rooms are 1.1 m and the guide asks for 1.2. The left stair leaves 1.0 m of corridor before the doors of cells 2 and 3: walkable, but look at the camera there first.
4. **Caravanserai: the stair's mouth.** A gallery post stands in it (x 7.97, y 7.65; the stair is x 7.9 to 9.1), and the rail runs straight across. Open the rail there and move the stair 0.25 m to the right, in the closed model too, or it jumps as one comes near. The rail has no solid today: the open model needs one.
   - **Your question about the door is answered** by `insides-great.patch`: a way in with `leaf: 'none'`, at the gallery's head. `within` starts at z 3.2, so the yard stays outdoors. "Nobody rides in" must begin at the gallery too: ask prep-code to try a rider in the yard.
   - Room doorways 1.1 m: make them 1.2.
5. **Peak pagoda: the stair is 0.8 m wide.** A body with its skin takes 0.78, before any hand rail. Make it 1.0 m. It fits: first flight x -2.1 to -1.1, y -1.4 to 1.1; landing and second flight y 1.1 to 2.1, up to x 0.1. That is 3.7 m of run, still 40 degrees. The altar and the way out at the top stay clear.

### Your four questions
- **Bell temple's hall in the terraces:** fits. 0.5 m of stone stays under the upper terrace. The bell's posts are 1.75 m thick on 2.98 m bases, so a 1.2 m pier under each looks thin from the gallery: 1.8 m would carry it. "Ring the bell" is on the upper terrace and is not touched, as long as its floor stays solid at z 7.2.
- **Sun Pagoda at 0.9 depth:** 48 degrees passes, since the game allows 50 indoors. It has 2 degrees to spare, so the ramp must be drawn from floor to floor and nothing steeper. The third stair is 0.95 m wide: keep its hand rail outside that width.
- **Peak pagoda's front:** replacing the middle post is right. Move the windows apart and keep both. The closed model stays as it is.
- **Repeats:** none that matters. The Sun Pagoda's ground floor is nearest to the city pagoda's (altar, mats): let the gilt sun and the oil jars lead. In the bell temple, leave out a second bell, tea things and the rows of cushions: `bellHall` has them.

### Buried court: two answers
- The cavern code already refuses riders and flyers, so nobody rides in.
- Its mouth is a box 3.4 m wide in the middle. The way is 6 m wide, but the drawn dark is 3 m, so that fits. Any mouth works by its model's name; one line in `Behind` is enough. The face stays as it is.

### Seen in passing, not part of this
- The censer on the bell temple's lower terrace stands in the middle of the second outer stair (y -14.8; the stair runs out to -15.8). One can pass on either side. A mend for whoever draws `bellTempleOpen`, in both models.
