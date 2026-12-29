// Moss on the bark that looks north, and bark that is not one even brown: in green lands only, by the same measure as the moss on
// their rock (Moss.hlsl). Included by Snowy.shader after LandTint.hlsl; a material says that it is bark by _DetailNormalMapScale 2.
#ifndef ASCENDANT_BARK
#define ASCENDANT_BARK

float _PaintMoss; // Paint.cs

float3 BarkMoss(float3 bark, float3 p, float3 n)
{
    float near = _PaintMoss * (1 - smoothstep(55, 90, distance(p, _WorldSpaceCameraPos))); [branch] if (near <= 0.004) return bark;
    float lie = SnowNoise3(p * 1.3 + 3.3) * 0.6 + SnowNoise3(p.zyx * 4.7) * 0.4;
    bark *= lerp(1, 0.8 + 0.4 * lie, near); // weathered lighter here and darker there, in every land
    float4 g = LandColour(TEXTURE2D_ARGS(_LandGrass, sampler_LinearClamp), p); float3 grass = lerp(float3(0.133, 0.231, 0.050), g.rgb, g.a);
    float damp = near * smoothstep(1.12, 1.45, grass.g / max(grass.r, 0.01)); [branch] if (damp < 0.01) return bark; // straw, sand and red country are too dry
    // North is towards less z. A root or a bough that lies flat holds it as well.
    float shade = smoothstep(-0.1, 0.8, -n.z) * 0.62 + smoothstep(0.4, 0.85, n.y) * 0.36;
    float much = damp * smoothstep(0.80, 1.02, shade + lie * 0.7);
    return lerp(bark, grass * float3(0.66, 0.70, 0.52) * (0.65 + 0.7 * lie), much * 0.8);
}
#endif
