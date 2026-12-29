// The ground's paint where it is steep, where the sea reaches it, and where one colour runs on too long. Every bit of it is worked out
// from the place alone, so no land has to be built again. GroundHow.cs says how much of each; where nothing is set, nothing changes.
#ifndef ASCENDANT_BANKS
#define ASCENDANT_BANKS

#ifndef ASCENDANT_NO_BANK_EARTH // Crag.shader wants only the water beside it, and has no layers of ground
// How far a bank is too steep for a picture laid on from above: from about 32 degrees, wholly at 50.
half BankSteep(float3 n) { return (1 - smoothstep(0.64, 0.85, n.y)) * _GroundHow.x; }

// The earth's picture laid on from the side a bank looks to. dx, dy: how the place changes from one pixel to the next.
half3 BankEarth(float3 p, float3 n, float3 dx, float3 dy)
{
    half x = smoothstep(0.35, 0.65, abs(n.x) / max(abs(n.x) + abs(n.z), 0.001)); // 4 m, as from above
    return lerp(SAMPLE_TEXTURE2D_GRAD(_Splat3, sampler_Splat0, p.xy * 0.25, dx.xy * 0.25, dy.xy * 0.25).rgb, SAMPLE_TEXTURE2D_GRAD(_Splat3, sampler_Splat0, p.zy * 0.25 + 0.37, dx.zy * 0.25, dy.zy * 0.25).rgb, x);
}
#endif

float _PaintBanks; // Paint.cs
TEXTURE2D(_NearWater); float4 _NearWaterAt; // WatersNear.cs: how high the water stands round the eye; x the height times y, y how much of it is known; its corner, and one over its size (0: none)

// How high a place lies over the water beside it, how high that stands, and how much it still counts here. Where none is known it is the sea's, at nought: so do
// the great lakes and the marshes. What only the picture knows is let go before the picture ends, 94 m from the eye at the nearest.
float NearWater(float3 p, out float level, out float near)
{
    level = 0; near = 1; [branch] if (_PaintBanks * _NearWaterAt.z <= 0) return p.y;
    float2 at = (p.xz - _NearWaterAt.xy) * _NearWaterAt.z; float2 h = SAMPLE_TEXTURE2D_LOD(_NearWater, sampler_LinearClamp, at, 0).rg;
    if (h.y > 0.5 && all(abs(at - 0.5) < 0.49)) level = h.x / h.y; // the known height alone, not a blend with nothing
    if (abs(level) > 0.3) near = (1 - smoothstep(55, 90, distance(p, _WorldSpaceCameraPos))) * smoothstep(0.5, 0.9, h.y); return p.y - level;
}

float _PaintEdge; // Paint.cs
float _PaintWetrock; // Paint.cs: rock at the water is wet plainly enough to be seen
// How ragged the wet line is, 0 to 1. One noise alone lies on a net of its own, a metre and a half to a square, and on a flat beach each square was seen: three, each turned another way.
half WetRagged(float2 p)
{
    float2 a = float2(0.80 * p.x - 0.60 * p.y, 0.60 * p.x + 0.80 * p.y), b = float2(0.28 * p.x + 0.96 * p.y, -0.96 * p.x + 0.28 * p.y);
    return SnowNoise(a * 0.19 + 3.1) * 0.46 + SnowNoise(b * 0.47 + 17.3) * 0.32 + SnowNoise(a.yx * 1.31 + 5.9) * 0.22;
}

// How wet the water beside it keeps the ground.
half ShoreWet(float3 p, half rock)
{
    [branch] if (_GroundHow.y <= 0) return 0;
    float level, near, high = NearWater(p, level, near); half far = lerp(0.35, lerp(0.95, 0.6, step(0.3, abs(level))), rock); // sand dries sooner than rock, which the waves splash; a river splashes less than the sea
    far += 0.2 * rock * _PaintWetrock * step(0.3, abs(level)); // by a river or a lake the band on rock was too thin to be seen
    [branch] if (high > 1.3 || high < -0.6) return 0;
    half ragged = _PaintEdge > 0 ? WetRagged(p.xz) : SnowNoise(p.xz * 0.7), dries = _PaintEdge > 0 ? 0.5 : 0.3; // and over more of the slope: a small step in the ground is then no line
    return smoothstep(-0.6, -0.1, high) * (1 - smoothstep(far - dries, far, high + (ragged - 0.5) * 0.45)) * _GroundHow.y * near;
}
#endif
