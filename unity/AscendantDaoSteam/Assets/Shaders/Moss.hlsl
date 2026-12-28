// Moss on rock that looks north and in its cracks, in green lands only: laid on after the land's own rock colour (LandStone), which
// turned the moss of Rock.hlsl grey in every land that has one.
#ifndef ASCENDANT_MOSS
#define ASCENDANT_MOSS

float _PaintMoss; // Paint.cs

float3 StoneMoss(float3 stone, float3 p, float3 n, float away, float open)
{
    float near = _PaintMoss * (1 - smoothstep(180, 320, away)); [branch] if (near <= 0) return stone;
    float4 g = LandColour(TEXTURE2D_ARGS(_LandGrass, sampler_LinearClamp), p); float3 grass = lerp(float3(0.133, 0.231, 0.050), g.rgb, g.a);
    float damp = near * smoothstep(1.12, 1.45, grass.g / max(grass.r, 0.01)); [branch] if (damp < 0.01) return stone; // straw, sand and red country are too dry
    // North is towards less z. Ledges hold it, a face in the sun hardly.
    float shade = smoothstep(-0.15, 0.75, -n.z) * 0.62 + smoothstep(0.35, 0.8, n.y) * 0.4 + (1 - open) * 0.22;
    float patch = RockNoise(p * 0.23 + 3.3) * 0.55 + RockNoise(p * 1.1) * 0.3 + RockNoise(p * 4.3) * 0.15, much = damp * smoothstep(0.90, 1.10, shade + patch * 0.62);
    return lerp(stone, grass * float3(0.62, 0.68, 0.5) * (0.7 + 0.6 * patch) * (0.55 + 0.45 * open), much * 0.85);
}
#endif
