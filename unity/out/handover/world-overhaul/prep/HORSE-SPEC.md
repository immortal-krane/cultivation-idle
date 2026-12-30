# One horse: the specification (c77)

By structures, 29 December. **A specification only. Nothing is generated, and this is no leave to spend.** The 15 to 30 credits in the owner's page are a guess. Before anything is made, the real price is read in Meshy, told to the owner, and a separate yes is waited for.

## What it is for

One body, used again everywhere: the horses at Hoofmarsh Stud, the riders' ring, what draws wagons and caravans, a herd on the flats. Today a heap of straw and a bowl stand where a horse should be ("There is no body for a horse", `docs/world-plan/improve/CLIENT.md`).

## The body

| | |
| --- | --- |
| Kind | a sturdy steppe horse: short legs, deep chest, thick neck, upright mane, full tail. Neither a racehorse nor a warhorse |
| Height | 1.42 m at the back, about 2.0 m at the ears; about 2.3 m long, 0.6 m wide |
| Pose | standing square on four straight legs, clear of each other and of the belly; head level, tail hanging free |
| Bare | no saddle, bridle, blanket or rider. Those are props built by code and hung on it |
| Look | the game's own: plain large shapes, soft painted colour, no single hairs, no shine |
| Colour | one light, even bay, so that code can tint it brown, grey, black and dun. No markings baked in |
| Not | no wings, horns or armour, nothing of a known horse from a film or game |

## The file

- `.glb` under 6 MB, which is the rule for every model; aim for 3 to 4 MB, as the 22 beasts have.
- A set polygon count, low-poly and game-ready. One mesh, one material, one colour picture.
- Closed underneath and between the legs. Feet at zero, looking the same way as the other beasts.
- To `art/models/beasts/horse.glb`, then `npm run art`.

## How it moves

- **First step: no bones.** The other beasts have none: `BeastMotion.cs` bends the legs and trails tail and head by code. The legs must stand apart for that, so the pose above matters most.
- To be tried before anything else: walk, trot, standing, grazing (head to the ground), turning in harness.
- **A skeleton only if that looks wrong.** It would cost more, so it would be a second question to the owner, never part of the first yes.

## What each use needs besides the body

| Use | From code or Blender, no credits |
| --- | --- |
| Stud and herd | four tints, sizes from 0.9 to 1.05; a foal is not this body made small, so none is promised |
| Riders | saddle and bridle; the seat at 1.42 m (`Mount.seat`); foot and hand places |
| Wagons | collar and shafts; the wagons in `School.Carts.cs` have an ox flag today and need one for the horse |
| Caravans | pack saddle with two loads; a line of three to five, one step apart |

## Cost in the game

- Triangles: no more than the beasts it stands beside. Read off two of them before the number is set.
- A herd: at most eight near by with moving legs, the rest standing. Frame time measured at the stud.

## Before the owner is asked

1. Read the present price in Meshy for one model with a colour picture, and for one try more. Say both numbers.
2. Say whether a reference picture by the owner exists. Without one it is made from words, and the first may miss.
3. Ask: this many credits, for this one body, yes or no?

## When it counts as good

It reads as a horse at 40 m by its outline alone; its feet stay on the ground in walk and trot; a rider sits on it without sinking in; it stands beside an ox and a person at the right size; the four tints look like four horses.
