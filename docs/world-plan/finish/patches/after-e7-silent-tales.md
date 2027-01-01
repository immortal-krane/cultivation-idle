# after-e7-silent-tales: four small stories that fell silent can go on

**REPLACED on 1 January by [after-e8-story-steps](after-e8-story-steps.md), which has the best of both. Do not put this one in: they change the same lines.**

**Written on 1 January, for L1546, L1566, L1567 and L1735. Compiled together with `after-e7-life-ends` and `after-e7-turn-in-time`: 0 errors. NOT PLAYED. The causes are read in the code, not seen in the game.**

| Step | What a player met | Why | The mend |
| --- | --- | --- | --- |
| The second bowl (L1546) and the foot of the cup (L1566), in the hermit's cave | the screen asked "Look at the second bowl", they pressed, and sat down instead | the seat beside it got the key before the story did | the key answers what the screen shows; the next press is the seat's |
| The sword student at dusk (L1567) | whoever stayed with the student from noon to dusk could not speak with them any more | the student of the day only leaves while nobody looks, and the one of the evening waited for that | whoever stands there sits down as the evening's student, before one's eyes |
| The furrow on the bank before dawn (L1735) | nothing was asked at the reed shrine | **likely, not proven:** the furrow lies at the water's edge, but the distance was measured from the middle of the shrine | it is asked anywhere on the way from where one stands to the shrine, within the same 9 m |

- **What else changes:** everywhere in the world a story's question on the screen now comes before a seat, a bench or a plant beside it. That is one press more for whoever wanted to sit, and only until it is answered.
- **Files:** `Acts.cs`, `Stories.cs`, `Stories.Things.cs`, `Stories.SmallA.cs`, `StoryTour.cs` (the check answers what is asked before it sits down). No words changed, nothing in the save, no land built. **Switch:** `-oldtales` gives the game as it was.
- **Play:** `-only cupGuest`, `stillOwing` and `atNine` in the Foothills, `lampByDay` in the Marsh; each must be PASS to its last step, and with `-oldtales` red as before. Then any check that sits down or works by a story's place once more: a red one there may only need the same extra press.
- **If `lampByDay/bank` stays red,** the distance was not the cause: write down how far the walker stands from the shrine and from its stand.
- **The fence way of `pathFirst` (L2853)** needs no mend that I know of: it was never played. Run `-only pathFirst -other`.
