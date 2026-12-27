// A window through leaves: what grows between the eye and the cultivator, or whoever they fight, is not drawn there, nor
// what would press against the lens. Leaves have no shape the camera could be stopped by, so without this a fight under a tree
// was a picture of its twigs. FollowCamera.cs says where; with another camera, or -nowindow, nothing is cut.
#ifndef ASCENDANT_THROUGH
#define ASCENDANT_THROUGH
float4 _ThroughEye;   // where the eye is, and whether there is a window at all
float4 _ThroughTo[2]; // the middle of who is to be seen, and how wide the window is there, metres (0: nobody)
float4 _ThroughLow;   // what grows lower than this (x for the first, y for the second) stays: grass and bushes at their feet
float _CutBark;       // 1: bark is cut open like leaves, as it was (-cutbark)
float _CutBush;       // 1: bushes are cut open too, as they were (-cutbush)
static bool Settled = false; // this corner's plant has been judged as a whole (Bush), and is not cut

// How much of a bush is left, 1 all of it, 0 nothing: the same for all its corners, so it is never seen cut open. It draws in to its foot over
// a quarter of a metre, and is gone where it would hide whoever is to be seen from the knees up; low or aside it stays. A window that is only opening takes
// it little by little. `wide`: half its width.
float Bush(float3 foot, float top, float wide)
{
    if (_ThroughEye.w < 0.5 || _CutBush > 0.5) return 1;
    Settled = true; float3 eye = _ThroughEye.xyz; float keep = distance(eye, float3(foot.x, (foot.y + top) * 0.5, foot.z)) - wide - 0.5; // in the lens itself
    for (int i = 0; i < 2; i++)
    {
        float4 to = _ThroughTo[i]; if (to.w <= 0) continue;
        float2 way = to.xz - eye.xz, e = foot.xz - eye.xz; float far = max(length(way), 0.01); way /= far;
        float along = dot(e, way), aside = abs(e.x * way.y - e.y * way.x), part = saturate(along / far);
        float beside = aside - lerp(0.3, to.w * 0.4, part) - wide * 0.85 + 1.5 * saturate(1 - to.w), below = lerp(eye.y, _ThroughLow[i] - 0.3, part) - top;
        keep = min(keep, max(max(beside, below), max(along - (far - 0.35), -along)));
    }
    return saturate(1 + keep * 4);
}

// Bark is not cut open: a trunk with a hole in it looks torn, and one thick enough to hide anybody brings the camera in by its own shape.
// Only what would stand in the lens itself is left out.
float Lens(float3 p) { return _ThroughEye.w < 0.5 ? 1 : length(p - _ThroughEye.xyz) - 0.45; }

// Over 0: drawn. Under 0: in the window. In metres, about, so it can be handed from corner to corner.
float Through(float3 p)
{
    if (_ThroughEye.w < 0.5 || Settled) return 1;
    float3 e = p - _ThroughEye.xyz; float keep = length(e) - 1.1;
    for (int i = 0; i < 2; i++)
    {
        float4 to = _ThroughTo[i]; if (to.w <= 0) continue;
        float3 d = to.xyz - _ThroughEye.xyz; float far = max(length(d), 0.01); d /= far;
        float along = dot(e, d), aside = length(e - d * along);
        // A cone, half a metre at the lens, that ends just short of them.
        float into = max(aside - lerp(0.5, to.w, saturate(along / far)), along - (far - 0.7));
        keep = min(keep, max(into, _ThroughLow[i] - p.y));
    }
    return keep + (sin(p.x * 5.1 + p.y * 3.3) + sin(p.z * 5.7 - p.y * 4.1)) * 0.12; // a ragged edge, that stays with the leaf
}
#endif
