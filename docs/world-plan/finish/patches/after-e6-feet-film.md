# after-e6-feet-film: do the feet go as fast as the person?

A check only (`LastLandsTour.FeetWalk.cs`, new, with its `.meta`): nothing a player meets changes, so there is no switch. It stands alone and goes on any tip.

**Why.** Everybody at the new places who has a walk is moved along it by the clock, once in the whole part of the day (`School.cs`, `Along`), and the walking motion never plays slower than 0.6 of its own pace. Reckoned from the sixteen lands' plans: 201 people have a walk, and 200 of them go slower than their feet.

**To play:** `-only feetwalk -shots`, about two minutes. Ah Duan under the arch in Red Dust: 5.6 m in 15.5 hours, 0.6 cm a second. Another: `-who land:place:person`, for example `-who emberWastes:throat:ni` or `-who venomJungle:verdigrisCut:dun`.

- Ten pictures, `lastlands-feetwalk-duan-01` to `-10`, a fifth of a second apart from one spot.
- The LOOK line: how long the feet walked, how far the person got, and how fast the foot that is down slides over the ground.
- As the game is now it should say FAIL: "for 12 s of 12 the feet walk and they stay where they are". If it says PASS, the reading is wrong and nothing needs mending.

Read, not compiled and not run by me.

**Played, 30 December, by the expansion in the World-e5 copy: the fault is real.** Pictures looked at by me (`unity/out/e5/feetwalk`): full steps, and the body in the same spot.

- Ah Duan: feet walking 12.0 s of 12, 0.08 m gone, the foot that is down slides 0.47 m a second. FAIL, as foretold.
- Warden Ni (`emberWastes:throat:ni`): 12.0 s of 12, 0.13 m gone, 0.52 m a second. FAIL.

The expansion mended one condition of the check: a place is called `land:place` in the game.
