// The web walk's ink (src/world3d/InkPass.tsx): a Sobel on the log of
// distance, so a jump of the same proportion is the same line near or far; lines fade into the distance
// as a brush's do; the sky is never inked; paper grain, and the corners a little darker.
Shader "AscendantDao/Ink"
{
    Properties
    {
        _Strength ("Strength", Range(0, 1)) = 1
        _Ink ("Ink", Color) = (0.043, 0.05, 0.055, 1)
    }
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" }
        ZWrite Off Cull Off ZTest Always
        HLSLINCLUDE
        #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
        #include "Packages/com.unity.render-pipelines.core/Runtime/Utilities/Blit.hlsl"
        #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/DeclareDepthTexture.hlsl"

        float _Strength;
        float4 _Ink;

        float Dist(float2 uv)
        {
            return LinearEyeDepth(SampleSceneDepth(uv), _ZBufferParams);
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
                return half4(_Ink.rgb, line_ * 0.85 * _Strength);
            }
            ENDHLSL
        }
    }
}
