# The Tomb With Its Door Outside: what it would take to walk the riddle (E216.1b, E216.o1)

Read from the code on 28 December. Nothing here is built, and nothing was looked at in the game.

**Short answer.** The layout alone cannot do it. The cavern has to be carved again in Blender. The helpers it needs are there, except that the statue must learn to turn its head and to point another way. By reading the code: no new words, no C#, no new save, no 2D art.

## What is wrong today

The riddle (`tombWithItsDoorOutside.hands`) says that whoever goes where the guards point ends up in the first room again. The right ways are: left, where the first guard looks; round behind the second; straight on past the third.

The cavern (`outside` in `art/blender/steamkit/cave_venomJungle.py`) is a plain row of rooms with one way on from each. Nobody can go wrong in it. In the first room the only way on is to the right, and the guard's hand points at it. So the room says the opposite of the page.

## The new plan

Metres, in the cavern's own frame; one comes in at y 0 and looks along +y, with -x to the left.

| Part | x | y | Floor |
| --- | --- | --- | --- |
| Hall | -1.2 to 1.2 | 0 to 6 | 0 |
| First room | -2.6 to 2.6 | 7 to 11.6 | 0 |
| Second room | -9 to -4 | 8 to 12.8 | -0.4 |
| Third room | -15.5 to -10.5 | 8 to 12.8 | -0.8 |
| Garden | -26 to -16.6 | 5.4 to 15.4 | -1.2 |
| Right way 1, left | -4.1 to -2.5 | 9.2 to 10.5 | steps down |
| Right way 2, behind the guard | -10.6 to -8.9 | 9.6 to 10.9 | steps down |
| Right way 3, straight on | -16.7 to -15.4 | 9.6 to 10.9 | steps down |
| Wrong way 1, ahead from the first room | -0.65 to 0.65 | 11.5 to 13.7 | 0 |
| Wrong way 2, to the right from the second | -7.2 to -5.9 | 12.7 to 13.7 | steps up to 0 |
| Passage, north side | -7.2 to 5.3 | 13.6 to 14.9 | 0 |
| Passage, east side | 4 to 5.3 | 2.4 to 14.9 | 0 |
| Passage, back into the hall | 1.1 to 4.1 | 2.4 to 3.7 | 0 |

Both wrong ways run into one passage, and it comes out in the hall. That is the joke of the riddle, done with nothing but walls: nobody is moved by the game. The third guard points back the way one came, so he needs no passage. On paper the rooms touch only where they should.

One flaw to accept or mend: from the passage one can also turn into the second room and so skip the first guard. It does no harm to the task.

## The work

1. `cave_venomJungle.py`: the rooms as above. The garden keeps its size and everything in it moves along with it. Its way in is now on its long side, so the bed on that side needs a gap in the middle.
2. `underparts.py`, `statue`: a turn of the head, and an arm that can point ahead or back. The first looks left and points ahead, the second points right, the third points back. The second stands far enough from the wall to go round.
3. The clues of the page, to be seen: a clean patch and water behind the second guard, dust with no footprints in front of the third.
4. While it is open, spots of their own for `guard1`, `lid`, `nail`, `cups`, `path`, `lampRoom` and `backDoor`. Now they only lie beside the guards or the garden. The low door behind the beans is not modelled at all.
5. Build the set `undergrounds` for this one cavern, import it, and generate the layout again for the new spots. I have not checked whether the Jungle's tiles must be built again too.
6. Look: go wrong twice, go right once, and come out. Check that the garden and its bed still work, and that a save made inside opens at the mouth.

Not in it: the guards letting their arms sink at the end. That wants a second set of three statues that changes places with the first.

## Recommendation

Do it, in the next Blender round after Thursday's pack. The entry asks for "a genuine spatial puzzle", and here the room now contradicts the page. It does not depend on the owner's yes to `doorInLine`, which is the other half: finding the way in from outside.

If it is not done, the smallest honest mend is still in Blender: turn the first guard so that his hand no longer points at the way on.
