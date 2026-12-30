# Heaven's storm is seen, not only read

For the pack after World-e5; row L3411. C# only: new `HeavenStorm.cs`; `Cultivation.cs`, `Weather.cs`, `SaveKeeper.cs` (one line), and the checks `LastLandsTour.LifeWheel.cs` and `SaveCheck.cs` (one line). Made on the code with World-e5's set in it. No engine, save, pay, balance, words, sound, art or land build. **Not compiled, run or seen.** Off: `-noheavenstorm`.

## Why nothing was seen

**The picture was not taken at the wrong moment: there was nothing to take.** `Cultivation.cs` gets what came of the breakthrough from the engine and opens its page in the same frame. Nothing tells the sky.
The parts were all made, for other things, and never started from here: a sky that closes and darkens (the old wood's anger), a soft light over everything (`Thunder.cs`) and a drawn bolt (`Rods.cs`). The last two wait for stormy **weather**.
The check stood facing the city gate with the weather held clear, so it saw little sky; that did not cause it.

## What the player sees now

1. They press "Attempt it". The page shuts, and in two seconds the sky closes over them.
2. As many bolts as the engine says fell, five at the most, come down 5 to 11 m before the eye, 1.5 s apart. They leave a scorch where they meet open ground. The last falls on the cultivator, or on the roof over them.
3. With the last bolt come the circle and the ring of qi that were there before, until now hidden behind the page.
4. Two seconds later the page tells what came of it, as before, and the sky opens over 3.5 s.

Five bolts take about 10 s, one bolt about 4 s. **The key for cultivation goes straight to the page.** The engine has decided everything before the first bolt, so closing the game in the middle changes nothing. Until the page comes the card keeps the old realm, and the Chronicle's messages wait too, so nothing gives the end away. A page the player opens meanwhile is not shut.
Under the ground, in a house, or while a land comes in: the page at once, as before. A Dao's breakthrough has no storm.

**It lengthens a great breakthrough by up to 10 s.** I take that as showing it, not as a change of pace; if the coordinator or the owner sees it otherwise, `Apart` and `Most` in `HeavenStorm.cs` make it shorter.

## Light

- One soft rise and fall at a time, never two within 1.5 s, also after a stutter. The usual limit for people sensitive to light is three flashes in a second.
- At its brightest 0.32, where the weather's own lightning has 0.55. That one waits until this is over.
- **The calm setting** (Settings, "Calm camera", the only one of its kind): the picture never lights up. The sky darkens, and pale lines come and go slowly.

## Sound

None is added. The breakthrough's own sound plays as before, now with the last bolt. Thunder for this is on the page of sounds for later.

## Cost

- **Nothing while there is no storm:** the thing is made at the first one and sleeps after it.
- **During one, by reading:** the scene's light is set anew each frame while it darkens or a bolt lights it, as at dusk or in the old wood; one bolt of about 200 faces; one small light without shadows; up to five rays at each bolt. No garbage after the first bolt. I expect under 0.1 ms on the processor. **Not known:** more clouds are drawn under a closed sky, as in any storm.
- **How it is measured:** the same check, with `-shots`, ends with a TIME line: the same view with bolts coming on and on, without, and with again. It also names the longest frame as the sky closes. In quiet, two rounds. The limit is 0.1 ms over the same closed sky; compare with `-weather storm` before blaming the bolts.

## To play

On a **fresh copy** of the account `storm-stands`, since the breakthrough is spent by one run: `-savecheck lastlands -shots -account <the copy> -only storm`. With `-noheavenstorm` on another copy it must say FAIL ("the world shows nothing of it").
It says whether the sky closes and the bolts fall, that nothing tells the end early, how long it took, how bright and how close together the lights were, that the sky opens again, that with the calm setting nothing lights up, and that hurrying it on leaves nothing behind.
Pictures: `storm-2-gathers`, `storm-2-bolt-1` to `-5`, `storm-3-came`, `storm-4-after`, `storm-5-calm`. Look for: a dark sky, a bolt one can see, people and ground still to be made out, and no bolt through a roof or a person.

**To know:** World-e4's tool made no account `storm-breaks`, so a storm that strikes somebody down is not played by this. Townspeople do not look up or run; that would be a new idea.
