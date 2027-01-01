# after-e9-small-things-together: a place's own small things may lie side by side (E302, E368, Kunlun and Ember)

**What was wrong:** the builder silently leaves out a small thing that lies within 1.2 m of any small thing already put down, its own neighbours included. Reckoned over every land's plan, 18 things are lost so: ten of the fourteen folded robes at the Struck Table (Kunlun), and eight glass panes on two of the glass beds of the Pill Terraces (Ember).

**The mend:** two lines in the editor. Things of the same place no longer push each other out. Walls, water, roads and the things of other places still do.

**Files:** `Assets/Editor/LandPlaces.cs`, `Assets/Editor/FoothillsDress.cs`. Needs a compile, then Kunlun and Ember built. No other land's plan loses a thing by this rule, so the others stay as they are.

**Not compiled, not built, not seen.**

**To look at after:** the Struck Table with fourteen robes; the glass beds of the Pill Terraces, each with its panes.
