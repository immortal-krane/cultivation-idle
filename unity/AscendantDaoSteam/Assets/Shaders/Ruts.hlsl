// Cart roads: two wheel ruts, grass left standing between them, and an edge the grass eats into. RoadsNear.cs says where the
// roads round the eye run; where it says nothing the road is as it was.
#ifndef ASCENDANT_RUTS
#define ASCENDANT_RUTS

float _PaintRuts; // Paint.cs
TEXTURE2D(_NearRoads); // x how far from the road's middle (metres, one side under nought), y how surely it is this road, zw which way is across it
float4 _NearRoadsAt; // its corner, one over its size, and 1 when there is a road in it

// x how deep in a rut, y how much grass, z which way and how far the ground leans across the road, w 1 where it is a road at all. across: that way, in the world.
half4 Ruts(float3 p, half earth, float away, out half2 across)
{
    across = 0; [branch] if (_PaintRuts * _NearRoadsAt.w <= 0 || away > 78 || earth < 0.04) return 0;
    float4 road = SAMPLE_TEXTURE2D_LOD(_NearRoads, sampler_LinearClamp, (p.xz - _NearRoadsAt.xy) * _NearRoadsAt.z, 0);
    half sure = saturate(road.y) * (1 - smoothstep(48, 78, away)) * _PaintRuts; if (sure < 0.01) return 0;
    across = road.zw / max(length(road.zw), 0.01);
    float wander = (SnowNoise(p.xz * 0.09 + 5.3) - 0.5) * 0.7 + (SnowNoise(p.xz * 0.9) - 0.5) * 0.07, d = road.x + wander;
    // The wheels stand 1.5 m apart. A second cart's pair runs beside it for a while, then in the same track.
    float other = (SnowNoise(p.xz * 0.05 + 31.7) - 0.5) * 1.6, a = abs(d) - 0.75, b = abs(d + other) - 0.75; half worn = 0.45 + 0.55 * SnowNoise(p.xz * 0.35 + 2.1);
    half ra = exp(-a * a * 70), rb = exp(-b * b * 90) * 0.55; bool first = ra >= rb; half rut = max(ra, rb) * worn * sure * smoothstep(0.35, 0.8, earth);
    float at = first ? a * sign(d) : b * sign(d + other); // the side of a rut falls to its middle; the least lip outside it
    half lean = clamp(at * (first ? 9 : 10), -1, 1) * rut;
    half tuft = SnowNoise(p.xz * 2.3) * 0.6 + SnowNoise(p.xz * 6.1 + 9) * 0.4;
    half middle = (1 - smoothstep(0.12, 0.5, abs(d))) * smoothstep(0.42, 0.62, tuft + (SnowNoise(p.xz * 0.12 + 17) - 0.5) * 0.7) * 0.6;
    [branch] if (middle > 0.01) { float4 e = LandColour(TEXTURE2D_ARGS(_LandEarth, sampler_LinearClamp), p); middle *= 1 - e.a * smoothstep(0.52, 0.62, LandLight(e.rgb)); } // none on a beach: its sand is paler than any earth
    half edge = smoothstep(0, 0.14, tuft * 0.9 + 0.12 - earth) * smoothstep(0.04, 0.2, earth); // the soft seam of road and grass, broken into tufts
    return half4(rut, saturate(max(middle, edge)) * sure * (1 - rut), lean, sure);
}
#endif
