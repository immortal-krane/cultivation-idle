# e5-clip-hooks (living-world, for World-e5): places ready for the owner's clips

Card c68: the bow first, then pouring tea, eating, playing an instrument. Only the owner's own or approved clips; no credits are spent.
Until a clip is there **nothing changes**: each place asks whether the body has it and else plays what it plays today.
**Off:** `-noownclips`. Not compiled, not run.

## The shot list

All: on the townspeople's own bones, on the spot, no travel, 30 frames a second, the last pose the same as the first. The name must be exact.

| | Clip's name | Length | What is seen | Where it then plays by itself |
| --- | --- | --- | --- | --- |
| 1 | `Bow` | 2.5 s, comes round again | feet still; fists come together before the chest; bent from the waist to about 45 degrees; one breath held; up again | the two old fishermen on Pearl Quay before sunrise (today they crouch) |
| 2 | `PourTea` | 3 s | standing, a small lean over the table, right hand at a pot's handle, left on its lid, eyes on the cup | whoever carries the pot in a tea house or at a tea stand |
| 3 | `Eat` | 4 s, comes round again | seated as in `Sit`; the left hand holds a bowl, the right goes from bowl to mouth twice; a short rest | whoever listens in a talk at a table, 11:30 to 13:30 and 17:30 to 19:30 |
| 4 | `PlayFlute` | 4 s, comes round again | seated on a mat, both hands at a flute held sideways, fingers move, a slow sway | the player before a tea house in the evening |
| 5 | `PlayZither` | 4 s, comes round again | seated, both hands over the strings, two clear plucks | **no place yet:** nobody has a zither to sit at. It waits for the instrument and its sound |

- **Bodies:** `Bow` for the fisherman first; `PourTea` for `teaMaster` and `townswoman`; `Eat` for all who sit; `PlayFlute` for whoever sits there.
- **How they get in:** the people's builder takes every clip in a person's model file by its name, so the clip belongs in that file, and the people are built again.
- **To know:** the hands that hold pot and flute are set by code after the clip. The clip gives body and head; whether the hands agree must be seen.
- **Still open even with clips:** a bowl in the eater's hand, and the sound of a real instrument.

**Files:** `Beings.cs` (`Own`, `OwnClip`), `DawnBow.cs`, `Bystanders.More.cs` (tea, flute), `Crowd.cs` (Together). There is no check of its own: without a clip there is nothing to see. `-only bow` and the tea show must be as before.
