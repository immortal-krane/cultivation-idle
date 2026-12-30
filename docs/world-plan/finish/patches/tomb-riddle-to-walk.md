# The Tomb With Its Door Outside: its riddle can be walked (E216.1b, E216.o1)

- **Files:** `cave_venomJungle.py`, `underparts.py`. The models are built: `take.py` (second/LIST.md in main) brings them.
- **What is new:** three rooms in a row to the left, each with a right way out and, in the first two, a wrong one. Both wrong ways join one passage that comes out in the hall. The first guard points ahead and looks left. The second points right; behind him are a washed floor and a water trough. The third points back and smiles. Footprints go only the wrong ways.
- **Also:** the thieves' plan on the third room's wall with a bench under it; the hoe on its nail and a lower nail; two cups on a ledge; a path behind the beans to a small door with nine notches. `guard1`, `lid`, `nail`, `cups`, `path`, `lampRoom` and `backDoor` have spots of their own.
- **The Jungle's ground need not be built again.** By the code, School.Inside.cs takes a spot by its name from the cavern before it looks for `by`. No layout, no words, no save, no C#.
- **The whole set belongs together:** a new cavern moves the colours on `steamKit_undergrounds.png`, so all 28 caverns come with it and their rooms must be made anew in one go.
- **Checked:** pictures in Blender; on paper every spot can be walked to, and the passage leads from the first room back to the hall. Not seen in Unity.
- **Look at:** go wrong twice, right once, and come out; the bed in the garden; a save made inside.
- **To switch off:** leave out the patch and the set `undergrounds`.
- **Not in it:** the guards letting their arms sink; the small door cannot be opened.
