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

// How wet the water beside it keeps the ground.
half ShoreWet(float3 p, half rock)
{
    [branch] if (_GroundHow.y <= 0) return 0;
    float level, near, high = NearWater(p, level, near); half far = lerp(0.35, lerp(0.95, 0.6, step(0.3, abs(level))), rock); // sand dries sooner than rock, which the waves splash; a river splashes less than the sea
    [branch] if (high > 1.3 || high < -0.6) return 0;
    return smoothstep(-0.6, -0.1, high) * (1 - smoothstep(far - 0.3, far, high + (SnowNoise(p.xz * 0.7) - 0.5) * 0.45)) * _GroundHow.y * near;
}
#endif
