// How the wind moves a plant in Snowy.shader: the whole tree bends from its foot (Breeze.hlsl, Lean), and on it the bough a little,
// each leaf a little more. The same in every pass, so its shadow and its ink go with it. After LitInput.hlsl.
#ifndef ASCENDANT_STIR
#define ASCENDANT_STIR
#include "Breeze.hlsl"
float _TightLeaves; // 1: leaves swing no wider in a gale than they did (-tightleaves)
float3 Stirred(float3 at)
{
    float4 bends = _DetailAlbedoMap_ST; bool leaf = _ClearCoatSmoothness > 0.0001;
    if (_ClearCoatMask < 0.5 || !leaf && bends.z <= 0) return at;
    float3 p = TransformObjectToWorld(at), move = 0;
    [branch] if (bends.z > 0 && _StillTrees < 0.5)
    {
        float3 foot = TransformObjectToWorld(float3(0, bends.w, 0)); float high = TransformObjectToWorld(float3(0, bends.w + bends.x, 0)).y - foot.y;
        move = Lean(foot, high, (at.y - bends.w) / max(bends.x, 0.001), bends.z);
    }
    if (leaf)
    {
        float gust = Gust(p.xz), t = _Time.y;
        if (_ClearCoatSmoothness > 0.1) gust *= smoothstep(0.7, 3.0, distance(p.xz, TransformObjectToWorld(float3(0, 0, 0)).xz));
        float bough = gust * (0.55 + 0.45 * sin(t * 1.3 + dot(p.xz, float2(0.31, 0.27)))), flutter = sin(t * 5.1 + dot(p, float3(2.3, 3.1, 1.9))) * gust;
        float hard = saturate(_Breeze.z - 0.3) * (1 - _TightLeaves) * (_ClearCoatSmoothness > 0.1 ? 0.4 : 1); // nothing more in a light air, twice as far in a gale; a willow's streamers, which go far already, a third more
        move += float3(_Breeze.x, -0.18, _Breeze.y) * (bough * 2.2 + flutter * 0.45) * _ClearCoatSmoothness * (0.35 + 2 * _Breeze.z + 3.6 * hard);
    }
    return TransformWorldToObject(p + move);
}
#endif
