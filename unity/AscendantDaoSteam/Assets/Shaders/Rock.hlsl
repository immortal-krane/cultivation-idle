// Rock worked out from where each point is, so it never smears down a cliff: tall blocks split by
// angular joints, smaller ones within them, each its own shade, and moss where it can hold. Shared by the ground (GroundTerrain.shader) and the
// far land (FarLand.shader), so a cliff looks the same when its tile comes in. Colours are in linear light.
#ifndef ASCENDANT_ROCK
#define ASCENDANT_ROCK

#ifndef ASCENDANT_GROUND_HOW
#define ASCENDANT_GROUND_HOW
float4 _GroundHow; // GroundHow.cs: x rock and banks close to, y the wet shore, z patches in red country; all 0: as before
#endif

float _PaintStone; // Paint.cs: 1 the blocks are under twice as tall as they are broad; 0 as before, four to five times, which on a steep face looked drawn out

static const float3 RockLight = float3(0.262, 0.275, 0.235); // a weathered face
static const float3 RockMid = float3(0.150, 0.164, 0.150);
static const float3 RockDeep = float3(0.058, 0.060, 0.076); // Soul Valley's slate, and the dark of the far range
static const float3 RockMoss = float3(0.110, 0.165, 0.045);

float RockHash(float3 p) { p = frac(p * float3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return frac((p.x + p.y) * p.z); }
float RockNoise(float3 p)
{
    float3 i = floor(p), f = frac(p), u = f * f * (3 - 2 * f);
    return lerp(lerp(lerp(RockHash(i), RockHash(i + float3(1,0,0)), u.x), lerp(RockHash(i + float3(0,1,0)), RockHash(i + float3(1,1,0)), u.x), u.y),
                lerp(lerp(RockHash(i + float3(0,0,1)), RockHash(i + float3(1,0,1)), u.x), lerp(RockHash(i + float3(0,1,1)), RockHash(i + float3(1,1,1)), u.x), u.y), u.z);
}

// Blocks split by angular joints: x 0 on a joint and growing into the block, y the block's own number (0 to 1).
// z: how far the block's face leans out here, each block its own way.
// Looks at the eight nearest seeds only, which is enough because each stays near the middle of its cell.
float3 RockBlocks(float3 p)
{
    float3 i = floor(p - 0.5); float a = 9, b = 9, id = 0, lean = 0;
    for (int k = 0; k < 8; k++)
    {
        float3 c = i + float3(k & 1, (k >> 1) & 1, k >> 2), h = frac(c * float3(0.1031, 0.1030, 0.0973)); h += dot(h, h.yxz + 33.33); h = frac((h.xxy + h.yxx) * h.zyx);
        float3 d = c + 0.2 + 0.6 * h - p; float m = dot(d, d);
        if (m < a) { b = a; a = m; id = h.x; lean = dot(d, h - 0.5); } else if (m < b) b = m;
    }
    return float3(sqrt(b) - sqrt(a), id, lean);
}

// How far the face stands out: 0 in the joints, about 1 on the blocks. block: the big block's own number, and the small one's.
// bend: pushes the joints out of true. deep: how open the joints are on this part of the face; most are only a change of plane.
float RockFace(float3 p, float3 bend, float2 deep, float fine, out float2 block)
{
    float3 q = p + bend, big = RockBlocks(q * float3(0.1, lerp(0.019, 0.06, _PaintStone), 0.1)); block = float2(big.y, 0.5);
    float h = lerp(0.42, smoothstep(0, 0.16, big.x) * 0.42, deep.x) + big.y * 0.22 + big.z * 0.5, small = 0.18;
    if (fine > 0.01) { float3 s = RockBlocks(q.zyx * float3(0.36, lerp(0.085, 0.21, _PaintStone), 0.36) + 7.7); small = lerp(small, lerp(0.14, smoothstep(0, 0.14, s.x) * 0.14, deep.y) + s.y * 0.1 + s.z * 0.2, fine); block.y = lerp(0.5, s.y, fine); }
    return h + small;
}

// Small cracks and chips, for a face within arm's reach. The grain between them was so soft that it looked hammered: it is finer now.
float RockChips(float3 p) { float3 s = RockBlocks(p * float3(1.5, lerp(0.6, 1.2, _PaintStone), 1.5) + 3.3); return s.y * 0.3 + s.z * 0.6 + 0.25 + RockNoise(p * lerp(5.3, 13, _GroundHow.x)) * lerp(lerp(0.4, 0.22, _GroundHow.x), 0.13, _PaintStone); }

// dark: 0 the Foothills' own stone, 1 slate. bumped: the normal with the fissures in it. open: 0 deep in a crack, 1 clear.
float3 RockLook(float3 p, float3 n, float away, float dark, out float3 bumped, out float open)
{
    float w = RockNoise(p * 0.045), fine = saturate(1.25 - away / 220);
    float m = RockNoise(p * 0.17 + 21.3), l = RockNoise(p.zyx * 0.075 + 40.9);
    float3 bend = float3((w * 5 + m * 3) * lerp(1, 0.55, _PaintStone), lerp(w * 14 + l * 16, w * 8 + m * 6, _PaintStone), (l * 7 - m * 3) * lerp(1, 0.55, _PaintStone)); float2 deep = float2(smoothstep(0.4, 0.68, l), smoothstep(0.5, 0.75, m));
    float hold = smoothstep(0.5, 0.78, n.y + (RockNoise(p * 0.13 + 5.1) - 0.5) * 0.55) + smoothstep(0.58, 0.78, RockNoise(p * 0.052 + 9.7)) * smoothstep(0.1, 0.4, n.y) * 0.65;
    float2 block, skip; float h = RockFace(p, bend, deep, fine, block); bumped = n;
    if (away < 700)
    {
        float e = max(lerp(0.18, 0.05, _GroundHow.x), away * 0.004); float3 side = normalize(float3(n.z, 0.0001, -n.x)), up = cross(side, n); if (up.y < 0) up = -up;
        float a = (RockFace(p + side * e, bend, deep, fine, skip) - h) / e, b = (RockFace(p + up * e, bend, deep, fine, skip) - h) / e;
        bumped = normalize(n - (side * clamp(a, -1, 1) + up * clamp(b, -1, 1)) * 1.1 * saturate(1.6 - away / 440));
    }
    open = smoothstep(0.12, 0.8, h); float near = saturate(1.3 - away / 45);
    if (near > 0.01)
    {
        float e = lerp(0.05, max(0.012, away * 0.0015), _GroundHow.x), g = RockChips(p); float3 side = normalize(float3(n.z, 0.0001, -n.x)), up = cross(side, n);
        bumped = normalize(bumped - (side * (RockChips(p + side * e) - g) + up * (RockChips(p + up * e) - g)) / e * 0.09 * near); open *= lerp(1, 0.55 + 0.5 * g, near);
    }
    float grain = away < 90 ? RockNoise(p * lerp(3.1, 7.3, _GroundHow.x)) : 0.5; grain = lerp(grain, 0.5, _GroundHow.x * saturate(away / 45 - 1)); // finer, and gone before it would shimmer
    float3 c = lerp(RockMid, RockLight, smoothstep(0.1, 0.9, block.x * 0.55 + w * 0.45));
    c = lerp(c, RockDeep * (0.8 + 0.6 * block.x), dark);
    hold = saturate(hold) * (1 - 0.6 * dark); float worn = max(hold * 0.8, smoothstep(0.66, 0.86, n.y) * 0.85); // moss and footworn slopes lie over the joints
    bumped = normalize(lerp(bumped, n, worn)); open = lerp(open, 1, worn);
    c *= lerp(0.48, 1.05, open) * (0.88 + 0.24 * grain) * (1 + (block.y - 0.5) * 0.44 * _GroundHow.x); // each small block a shade of its own
    return lerp(c, RockMoss * (0.75 + 0.5 * grain) * (0.75 + 0.5 * block.x), hold);
}
#endif
