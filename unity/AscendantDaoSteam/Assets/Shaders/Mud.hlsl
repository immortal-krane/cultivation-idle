// A belt of dark wet mud round marsh water, over grass and earth alike. It stands on the water's height that Banks.hlsl knows (NearWater).
#ifndef ASCENDANT_MUD
#define ASCENDANT_MUD

float _PaintMud; // Paint.cs
float4 _NearMud; // MudHow.cs: how much by water above the sea, and by water at the sea's height

half Mud(float3 p, float3 n)
{
    [branch] if (_PaintMud * (_NearMud.x + _NearMud.y) <= 0) return 0;
    float level, near, high = NearWater(p, level, near); [branch] if (near <= 0 || high > 1.1 || high < -1) return 0;
    float broad = SnowNoise(p.xz * 0.21 + 3.7), fine = SnowNoise(p.xz * 1.7), top = 0.24 + 0.5 * broad + (fine - 0.5) * 0.2 + (SnowNoise(p.xz * 5.3) - 0.5) * 0.12; // some places it runs up the bank, others it hardly shows
    return _PaintMud * lerp(_NearMud.y, _NearMud.x, step(0.3, abs(level))) * smoothstep(-1, -0.4, high) * (1 - smoothstep(top - 0.2, top, high)) * smoothstep(0.6, 0.85, n.y) * near;
}

// Its colour: the land's own earth, soaked.
float3 MudColour(float3 p)
{
    float4 e = LandColour(TEXTURE2D_ARGS(_LandEarth, sampler_LinearClamp), p); float grain = SnowNoise(p.xz * 3.3) * 0.6 + SnowNoise(p.xz * 9.1) * 0.4;
    return lerp(float3(0.062, 0.047, 0.031), e.rgb * 0.45, e.a) * (0.78 + 0.44 * grain);
}
#endif
