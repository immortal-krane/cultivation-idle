// The ground's paint where it is steep, where the sea reaches it, and where one colour runs on too long. Every bit of it is worked out
// from the place alone, so no land has to be built again. GroundHow.cs says how much of each; where nothing is set, nothing changes.
#ifndef ASCENDANT_BANKS
#define ASCENDANT_BANKS

// How far a bank is too steep for a picture laid on from above: from about 32 degrees, wholly at 50.
half BankSteep(float3 n) { return (1 - smoothstep(0.64, 0.85, n.y)) * _GroundHow.x; }

// The earth's picture laid on from the side a bank looks to. dx, dy: how the place changes from one pixel to the next.
half3 BankEarth(float3 p, float3 n, float3 dx, float3 dy)
{
    half x = smoothstep(0.35, 0.65, abs(n.x) / max(abs(n.x) + abs(n.z), 0.001)); // 4 m, as from above
    return lerp(SAMPLE_TEXTURE2D_GRAD(_Splat3, sampler_Splat0, p.xy * 0.25, dx.xy * 0.25, dy.xy * 0.25).rgb, SAMPLE_TEXTURE2D_GRAD(_Splat3, sampler_Splat0, p.zy * 0.25 + 0.37, dx.zy * 0.25, dy.zy * 0.25).rgb, x);
}

// How wet the water beside it keeps the ground. The sea, the great lakes and the marshes all stand at nought; a river's height is not known here.
half ShoreWet(float3 p, half rock)
{
    half far = lerp(0.35, 0.95, rock); // sand dries sooner than rock, which the waves splash
    [branch] if (_GroundHow.y <= 0 || p.y > 1.3 || p.y < -0.6) return 0;
    return smoothstep(-0.6, -0.1, p.y) * (1 - smoothstep(far - 0.3, far, p.y + (SnowNoise(p.xz * 0.7) - 0.5) * 0.45)) * _GroundHow.y;
}
#endif
