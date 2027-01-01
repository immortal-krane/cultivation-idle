# The sea's foam ends by and by in a river's mouth (CO2; row L1377)
Files: `Water.shader`, `WaterHow.cs`. The pack only, no land build. Switch `-hardsea`: as it was.
Cause: the shader took all water under 0.12 m for sea and all above for river, so foam, swell and reef stopped at one height: a straight line across the mouth.
Mend: the sea fades out between 0.06 and 0.4 m and the river's own foam comes in. Still marsh at the sea's height stays as it is.
The shader was read, not compiled: no Unity here. First thing to look at: no error on `AscendantDao/Water`.
Look at: a river's mouth on the Coast and the Isles, from the bank and from above.
