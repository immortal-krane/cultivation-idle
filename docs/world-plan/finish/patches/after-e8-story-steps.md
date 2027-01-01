# after-e8-story-steps: five small-story steps that said nothing

Against `9d3f8683e` (`steam-lore`). **Compiled outside Unity together with the four below, no errors. Not played:** the causes are read in the runs of `unity/out/e6/overhaul`
(e7 has no run of these five) and in the code. **It takes the place of `after-e7-silent-tales`:** use this one, never both.
No new words, nothing saved, nothing paid. Rows L1546, L1566, L1567, L1735, L2853.

| Row | Step | What happened | Wrong | Mend |
| --- | --- | --- | --- | --- |
| L1546 | `cupGuest/bowl` | "Look at the second bowl" was on the screen, the key was pressed, no line came | **game** | the key does what the screen says |
| L1566 | `stillOwing/foot` | the same, at the cup | **game** | the same |
| L1567 | `atNine/dusk` | the student cannot be spoken to after 15:00 while one stays and watches them | **game** | they sit down where they are |
| L1735 | `lampByDay/bank` | "Look at the bank" never came, for anybody | **game** | asked from the shore, where the furrow is |
| L2853 | `pathFirst/pitDug` (only in the run played the other way) | two older tales had the first talk in the town | **check** | the check speaks to them again |

## Why

- **The bowl and the cup.** The hermit's mat is 1.7 m from the cup and 2.5 m from the bowl, and a seat answers from 2.2 m. The story's line is written over the seat's, but the key
  asked the seat first (`Rig.cs`). So it should have sat them down. That is read from the code and the plan of the cave; the log does not name the seat.
  From the way in, one meets the bowl before the mat is in reach, so a player could be lucky.
  Now there is one rule for the key:
  1. a story's open question, once;
  2. then whichever is nearer, a thing of the room or its place to work (`after-e8-room-lines`);
  3. then the seat.

  What a story asks every time (`again`, the boatman of the Marsh) is not asked where a seat or a work has the key, and nothing is asked while one sits or works: the key would not answer it.
  Above this rule stay, as before, the boat, the ferry, one's own home, a beast close by, the rides and an errand in hand.
- **The student.** They are two entries with one name: drilling until 15:00, crouching from 15:00. The first may not vanish before one's eyes and the second may not come while the first is there.
  Now the same person at the same place goes over from one to the other.
- **The bank.** It was measured from the middle of the shrine, 9 m at most; one stands 17.5 m off, with water between. Now it is asked anywhere on the way from where one
  stands to the shrine, within the same 9 m of that way (taken over from `after-e7-silent-tales`).
- **The pit.** `lastRedCord/told` and `tamerSouth/told` were told in that talk, and a small story waits for the next one. That is how it is meant. In the two full runs the step passes.

## Files

`Rig.cs` (the line of the use key), `Stories.cs` (`Beat.way`, `Where`, `Between`, `Look`, `Answers`), `Stories.Things.cs` (`Come`), `Stories.SmallA.cs` (one word at `bank`), `StoryTour.cs` (`Beat`; before it sits down it answers what is asked there, also taken over).

Switch: `-oldtales`, for the bowl, the cup, the student and the bank as before.

**Goes on with** `after-e8-room-lines`, `after-e7-life-ends`, `after-e7-turn-in-time` and `after-e8-two-walks`: all five on `9d3f8683e`, in two orders, with the same result.
Core and Game of all five compiled together with Unity's own list of settings: 0 errors. The editor scripts, and the engine's two TypeScript files in `life-ends`, were not tried.
Where `git apply` says that `two-walks` does not apply, the copy on disk has Windows line ends: take it with `git show HEAD:<patch> | git apply`.

No cost to speak of: one look through the land's few bodies four times a second, only for one who is not there at their hour.

## To check

On a copy of the test account, each into its own folder:

    -savecheck stories -stories -land azureFoothills -only cupGuest,stillOwing,atNine -shots
    -savecheck stories -stories -land blackwindMarsh -only lampByDay -shots
    -savecheck stories -stories -land southernWilds -only pathFirst -other -shots

Expected PASS: `cupGuest/bowl`, `/wall`, `/mat`; `stillOwing/foot`; `atNine/dusk`, `/foot`; `lampByDay/bank`, `/nearly`; `pathFirst/pitDug`, `/mother`, `/fence`, `/row`.
The steps after the five have never been reached, so a red one there is news and not a step back.
With `-oldtales` the first two lines must give `cupGuest/bowl`, `stillOwing/foot`, `atNine/dusk` and `lampByDay/bank` red again.

In the pictures: the student crouches before the Sword-Testing Stone and does not jump; the furrow can be seen from where the bank is asked about.
By hand, once: after the bowl and the cup are read, the key by the mat sits them down as ever.

No row is done by this patch alone: each needs its PASS from the game.
