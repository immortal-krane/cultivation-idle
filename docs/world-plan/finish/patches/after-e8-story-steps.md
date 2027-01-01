# after-e8-story-steps: five small-story steps that said nothing

Against `ee9ce73d6` (`steam-lore`). Not compiled and not played: read only, in the runs of `unity/out/e6/overhaul` (e7 has no run of these five) and in the code.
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
  Now a story's own question takes the key before seats, benches and gathering spots, once each; then the seat has it again. What is asked every time (`again`, the boatman of the Marsh)
  leaves the key as it was. While one sits or works, no story asks, since the key would not answer it.
- **The student.** They are two entries with one name: drilling until 15:00, crouching from 15:00. The first may not vanish before one's eyes and the second may not come while the first is there.
  Now the same person at the same place goes over from one to the other.
- **The bank.** It was measured from the middle of the shrine, 9 m at most; one stands 17.5 m off, with water between. Now from where one stands.
- **The pit.** `lastRedCord/told` and `tamerSouth/told` were told in that talk, and a small story waits for the next one. That is how it is meant. In the two full runs the step passes.

## Files

`Rig.cs` (the line of the use key), `Stories.cs` (`Beat.shore`, `Where`, `Look`, `First`), `Stories.Things.cs` (`Come`), `Stories.SmallA.cs` (one word at `bank`), `StoryTour.cs` (`Beat`).

Switches: `-nostorykey` (the bowl and the cup as before), `-noturnto` (the student as before). The bank has none: it is one word of data.
No cost to speak of: one look through the land's few bodies four times a second, only for one who is not there at their hour.

## To check

On a copy of the test account, each into its own folder:

    -savecheck stories -stories -land azureFoothills -only cupGuest,stillOwing,atNine -shots
    -savecheck stories -stories -land blackwindMarsh -only lampByDay -shots
    -savecheck stories -stories -land southernWilds -only pathFirst -other -shots

Expected PASS: `cupGuest/bowl`, `/wall`, `/mat`; `stillOwing/foot`; `atNine/dusk`, `/foot`; `lampByDay/bank`, `/nearly`; `pathFirst/pitDug`, `/mother`, `/fence`, `/row`.
The steps after the five have never been reached, so a red one there is news and not a step back.
With `-nostorykey -noturnto` the first line must give `cupGuest/bowl`, `stillOwing/foot` and `atNine/dusk` red again.

In the pictures: the student crouches before the Sword-Testing Stone and does not jump; the furrow can be seen from where the bank is asked about.
By hand, once: after the bowl and the cup are read, the key by the mat sits them down as ever.

No row is done by this patch alone: each needs its PASS from the game.
