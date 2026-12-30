// The colours each region lends to what every region shares: its grass, its earth, its rock and its water. Pictures of the
// whole world from above, 16 m a point, soft where two regions meet (made by Editor/LandTint.cs, set by LandColours.cs):
// the colour itself, and in alpha how much of it. Where nothing is set, everything keeps the Foothills' own colours.
#ifndef ASCENDANT_LAND_TINT
#define ASCENDANT_LAND_TINT

TEXTURE2D(_LandGrass); TEXTURE2D(_LandEarth); TEXTURE2D(_LandRock); TEXTURE2D(_LandWater);
TEXTURE2D(_LandSnow); // red: the height snow begins to lie at, over 512 m; alpha: how much of it
TEXTURE2D(_LandClouds); // the seas of cloud (CloudSea.cs); red: how high one stands, over 512 m; alpha: how far into one a place is
float4 _LandMap; // the world's corner, and one over its size; all 0 until set
#ifndef ASCENDANT_GROUND_HOW
#define ASCENDANT_GROUND_HOW
float4 _GroundHow; // GroundHow.cs: x rock and banks close to, y the wet shore, z patches in red country; all 0: as before
#endif

float4 LandColour(TEXTURE2D_PARAM(map, s), float3 p)
{
    if (_LandMap.z == 0) return 0;
    return SAMPLE_TEXTURE2D_LOD(map, s, (p.xz - _LandMap.xy) * _LandMap.zw, 0);
}
float2 LandClouds(float3 p) { return LandColour(TEXTURE2D_ARGS(_LandClouds, sampler_LinearClamp), p).ra * float2(512, 1); } // its height, and its cover
float LandLight(float3 c) { return dot(c, float3(0.2126, 0.7152, 0.0722)); }

float _PaintLawns; // Paint.cs
float SnowNoise(float2 p);
// Green grass is not one even green: drier and straw coloured here, deep and wet there, in patches of some five to thirty metres.
float3 LandLawn(float3 grass, float3 p)
{
    float green = _PaintLawns * smoothstep(0.98, 1.12, grass.g / max(grass.r, 0.01)); [branch] if (green < 0.004) return 1;
    float n = SnowNoise(p.xz * 0.036 + 61.3) * 0.6 + SnowNoise(p.xz * 0.15 + 8.9) * 0.4;
    return lerp(1, lerp(1, float3(1.26, 1.07, 0.82), smoothstep(0.52, 0.74, n)) * lerp(1, float3(0.72, 0.86, 0.80), smoothstep(0.46, 0.26, n)), green);
}
// A land without a colour of its own for its grass (Azure, Willowmere) keeps the Foothills': its lawns by that green, the one Moss.hlsl knows too.
float3 LandOwnLawn(float3 p) { return LandLawn(float3(0.133, 0.231, 0.050), p); }
// Red country runs on in one red for a kilometre (the Battlefield): here dry straw and grey ash lie in it in patches of some thirty to
// eighty metres. What the land's grass colour is multiplied by; 1 wherever the grass is not so red. Asked by the ground, its blades and the
// far land alike, so that a patch is the same in all three.
float3 LandPatch(float3 grass, float3 p)
{
    float red = _GroundHow.z * smoothstep(2.1, 2.8, grass.r / max(grass.g, 0.01)); [branch] if (red < 0.004) return LandLawn(grass, p);
    float broad = SnowNoise(p.xz * 0.017 + 3.1) * 0.6 + SnowNoise(p.xz * 0.07 + 11.7) * 0.25 + SnowNoise(p.xz * 0.45) * 0.15, other = SnowNoise(p.xz * 0.009 + 23.3);
    float3 to = lerp(float3(0.330, 0.215, 0.092), float3(0.135, 0.105, 0.082), smoothstep(0.38, 0.62, other)); // straw, ash
    return lerp(1, to / max(grass, 0.01), red * 0.62 * smoothstep(0.42, 0.7, broad));
}

// The ground's painted layers (grass, meadow, rock, earth): their own light and dark kept, the colour the land's.
float3 LandGround(float3 albedo, float4 splat, float3 p)
{
    float4 g = LandColour(TEXTURE2D_ARGS(_LandGrass, sampler_LinearClamp), p); float green = splat.r + splat.g, all = green + splat.a;
    if (all < 0.01) return albedo;
    float3 own = albedo; [branch] if (g.a < 0.996) own *= lerp(1, LandOwnLawn(p), saturate(green)); if (g.a < 0.004) return own;
    float4 e = LandColour(TEXTURE2D_ARGS(_LandEarth, sampler_LinearClamp), p);
    float grain = clamp(LandLight(albedo) / (splat.r * 0.197 + splat.g * 0.357 + splat.b * 0.22 + splat.a * 0.2 + 0.001), 0.55, 1.5);
    g.rgb *= LandPatch(g.rgb, p);
    return lerp(own, (g.rgb * (splat.r + splat.g * 1.12) + e.rgb * splat.a) / all * grain, g.a);
}

// Rock worked out in space (Rock.hlsl).
// usual: how light that rock is as a rule.
float3 LandStone(float3 stone, float3 p, float usual = 0.17)
{
    float4 r = LandColour(TEXTURE2D_ARGS(_LandRock, sampler_LinearClamp), p); if (r.a < 0.004) return stone;
    return lerp(stone, r.rgb * LandLight(stone) / usual, r.a);
}

// Snow lying: thicker the higher, only where a face looks up, its edge ragged and its patches as broad as a yard.
static const float3 SnowWhite = float3(0.60, 0.66, 0.76);
float SnowHash(float2 p) { float3 q = frac(p.xyx * 0.1031); q += dot(q, q.yzx + 33.33); return frac((q.x + q.y) * q.z); }
float SnowNoise(float2 p)
{
    float2 i = floor(p), f = frac(p), u = f * f * (3 - 2 * f);
    return lerp(lerp(SnowHash(i), SnowHash(i + float2(1, 0)), u.x), lerp(SnowHash(i + float2(0, 1)), SnowHash(i + float2(1, 1)), u.x), u.y);
}
// hold: how steep a face it still clings to, as the up part of its normal (0.8 on open ground, less on rough rock or a pine).
// The same through all three ways, so that nothing it is laid on is streaked up and down.
float SnowNoise3(float3 p)
{
    float l = floor(p.y), u = p.y - l; u = u * u * (3 - 2 * u);
    return lerp(SnowNoise(p.xz + l * float2(17.3, 41.7)), SnowNoise(p.xz + (l + 1) * float2(17.3, 41.7)), u);
}
float LandSnow(float3 p, float3 n, float hold)
{
    float4 s = LandColour(TEXTURE2D_ARGS(_LandSnow, sampler_LinearClamp), p); if (s.a < 0.004) return 0;
    float broad = SnowNoise(p.xz * 0.045), fine = SnowNoise3(p * 0.9);
    float high = smoothstep(-10, 45, p.y - s.r * 512 + (broad - 0.5) * 70 + (fine - 0.5) * 12);
    return s.a * high * smoothstep(hold - 0.16, hold + 0.1, n.y + (fine - 0.5) * 0.16);
}
// Snow on a tree or a roof: it lies in pads, and the needles or the tiles show between them. pad: how many of those to a metre.
float LandSnowPads(float3 p, float3 n, float hold, float pad, float much)
{
    float lie = SnowNoise3(p * pad) * 0.5 + SnowNoise3(p.zyx * pad * 2.7) * 0.3 + SnowNoise3(p * pad * 7.1) * 0.2;
    float edge = 0.03 + saturate(fwidth(lie)); // crisp close to, soft where a pad is smaller than a pixel
    return LandSnow(p, n, hold) * smoothstep(1 - much - edge, 1 - much + edge, lie);
}
#endif
