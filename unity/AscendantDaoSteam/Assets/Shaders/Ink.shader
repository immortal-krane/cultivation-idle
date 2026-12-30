// The web walk's ink (src/world3d/InkPass.tsx): a Sobel on the log of
// distance, so a jump of the same proportion is the same line near or far; lines fade into the distance
// as a brush's do; the sky is never inked; paper grain, and the corners a little darker.
Shader "AscendantDao/Ink"
{
    Properties
    {
        _Strength ("Strength", Range(0, 1)) = 1
        _Ink ("Ink", Color) = (0.043, 0.05, 0.055, 1)
        // How much of the ink the bare ground's own folds keep: 0 none, 1 as strong as on everything else, as it was
        // before 2026-12-23. The one number to turn back (Settings/Ink.mat).
        _GroundInk ("Ink on the ground's folds", Range(0, 1)) = 0
    }
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" }
        ZWrite Off Cull Off ZTest Always
        HLSLINCLUDE
        #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
        #include "Packages/com.unity.render-pipelines.core/Runtime/Utilities/Blit.hlsl"
        #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/DeclareDepthTexture.hlsl"

        float _Strength, _GroundInk;
        float4 _Ink;

        float Dist(float2 uv)
        {
            return LinearEyeDepth(SampleSceneDepth(uv), _ZBufferParams);
        }

        // InkLines.cs: 1 where the ground is seen, or something too far off to be drawn round; 0 on every other thing.
        TEXTURE2D_X(_GroundMask);
        float Ground(float2 uv) { return SAMPLE_TEXTURE2D_X_LOD(_GroundMask, sampler_PointClamp, uv, 0).r; }
        float3 At(float2 uv) { return ComputeWorldSpacePosition(uv, SampleSceneDepth(uv), UNITY_MATRIX_I_VP); }

        // How much of a cliff a fold in the ground is: 1 when its near side is itself steep (a face seen from below), or
        // when one looks down over it and what is seen past it lies many metres lower (a cliff's lip). A lip breaks off: the
        // ground before it is still seen from above. A knoll's crest rolls away until the eye only grazes it, and has no line.
        // `away` is the step on the picture from the far side to the near one.
        float Cliff(float2 uv, float2 away, float drop)
        {
            float2 shape = _ScreenParams.xy / _ScreenParams.yx, side = float2(-away.y, away.x) * shape.yx, a = uv + away * 2;
            float3 p = At(a), along = At(uv + away * 4) - p;
            float3 n1 = normalize(cross(along, At(a + side * 2) - p)), n2 = normalize(cross(along, At(a - side * 2) - p)), n = abs(n1.y) > abs(n2.y) ? n1 : n2, look = normalize(p - _WorldSpaceCameraPos);
            float down = -look.y, breaks = smoothstep(0.5, 0.8, abs(dot(n, look)) / max(down, 0.001)); // 1: as flat as level ground looks from here
            return max(1 - smoothstep(0.6, 0.76, abs(n.y)), smoothstep(0.17, 0.3, down) * smoothstep(5.0, 10.0, drop) * breaks); // steeper than 40 to 53 degrees; or looking 10 to 17 degrees down over a drop of 5 to 10 m
        }

        ENDHLSL
        // Over the finished frame: the paper's grain, and the corners a little darker.
        Pass
        {
            Name "Paper"
            HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment Frag
            half4 Frag(Varyings input) : SV_Target
            {
                UNITY_SETUP_STEREO_EYE_INDEX_POST_VERTEX(input);
                float2 uv = input.texcoord;
                half3 colour = SAMPLE_TEXTURE2D_X(_BlitTexture, sampler_PointClamp, uv).rgb;
                float2 px = floor(uv * _ScreenParams.xy);
                float n = frac(sin(dot(px, float2(12.9898, 78.233))) * 43758.5453);
                float vignette = smoothstep(0.35, 0.95, distance(uv, float2(0.5, 0.5)));
                return half4(lerp(colour, _Ink.rgb, (vignette * 0.28 + n * 0.035) * _Strength), 1);
            }
            ENDHLSL
        }
        // Over the solid world, before water, mist and light are laid on it: what lies under water is not drawn round on top of it.
        Pass
        {
            Name "Lines"
            Blend SrcAlpha OneMinusSrcAlpha, Zero One
            HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment Frag
            half4 Frag(Varyings input) : SV_Target
            {
                UNITY_SETUP_STEREO_EYE_INDEX_POST_VERTEX(input);
                float2 uv = input.texcoord;
                // One line a pixel wide at 900 lines tall, as the web draws it; wider on bigger windows.
                float2 texel = max(1.0, _ScreenParams.y / 900.0) / _ScreenParams.xy;
                float c = Dist(uv);
                float tl = log(Dist(uv + texel * float2(-1, 1)));
                float t = log(Dist(uv + texel * float2(0, 1)));
                float tr = log(Dist(uv + texel * float2(1, 1)));
                float l = log(Dist(uv + texel * float2(-1, 0)));
                float r = log(Dist(uv + texel * float2(1, 0)));
                float bl = log(Dist(uv + texel * float2(-1, -1)));
                float b = log(Dist(uv + texel * float2(0, -1)));
                float br = log(Dist(uv + texel * float2(1, -1)));
                float gx = -tl - 2 * l - bl + tr + 2 * r + br;
                float gy = -bl - 2 * b - br + tl + 2 * t + tr;
                float edge = length(float2(gx, gy));
                float far = _ProjectionParams.z;
                // A step in log distance of J reads as an edge of about 4J. Within a few metres, a 3 to 9% jump is a line
                // (a figure against a wall). From 5 m out only a jump of about a fifth to a third is: buildings
                // and real ridges keep their line, the low swells of rolling ground don't draw cracks over it.
                float soft = smoothstep(5.0, 25.0, c);
                float line_ = smoothstep(lerp(0.18, 0.8, soft), lerp(0.45, 1.3, soft), edge) * (1 - smoothstep(70.0, 190.0, c)) * step(c, far * 0.98);
                // Bare ground on every side: a dune's crest or a low bank, not the edge of a thing. Where a house, a rock, a tree or
                // a person is on either side, some of these nine are not ground, and the line is left as it is.
                [branch] if (line_ > 0.003 && _GroundInk < 0.999)
                {
                    float bare = Ground(uv);
                    float2 away = 0; float least = log(c), most = least, d; float2 near = 0, off = 0;
                    #define ROUND(x, y, v) bare = min(bare, Ground(uv + texel * float2(x, y))); d = v; if (d < least) { least = d; near = float2(x, y); } if (d > most) { most = d; off = float2(x, y); }
                    ROUND(-1, 1, tl) ROUND(0, 1, t) ROUND(1, 1, tr) ROUND(-1, 0, l) ROUND(1, 0, r) ROUND(-1, -1, bl) ROUND(0, -1, b) ROUND(1, -1, br)
                    #undef ROUND
                    if (bare > 0.99)
                    {
                        away = normalize(near - off + float2(0, -0.001)) * texel;
                        line_ *= lerp(_GroundInk, 1, Cliff(uv, away, At(uv + texel * near).y - At(uv + texel * off).y));
                    }
                }
                return half4(_Ink.rgb, line_ * 0.85 * _Strength);
            }
            ENDHLSL
        }
        // The two halves of the ground's mask (InkLines.cs), one after the other into the same small picture.
        // First, where the ground is seen: GroundTerrain.shader leaves a 1 in the stencil there.
        Pass
        {
            Name "Ground"
            Stencil { Ref 1 ReadMask 1 Comp Equal }
            HLSLPROGRAM
            #pragma vertex Full
            #pragma fragment One
            float4 Full(uint id : SV_VertexID) : SV_POSITION { return GetFullScreenTriangleVertexPosition(id); }
            half4 One() : SV_Target { return 1; }
            ENDHLSL
        }
        // Then the sky and all that lies past 150 m: a crest with only those behind it is bare ground too.
        Pass
        {
            Name "Far"
            ZTest LEqual
            HLSLPROGRAM
            #pragma vertex Full
            #pragma fragment One
            float4 Full(uint id : SV_VertexID) : SV_POSITION { return GetFullScreenTriangleVertexPosition(id, (1.0 / 150.0 - _ZBufferParams.w) / _ZBufferParams.z); }
            half4 One() : SV_Target { return 1; }
            ENDHLSL
        }
    }
}
