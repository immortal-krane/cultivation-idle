// The sea of cloud that fills a region's basins (Editor/LandClouds.cs): billows that rise and drift slowly, in three
// skins, the lowest thick and the upper ones torn, soft wherever a peak or a slope comes up through them. Drawn right after
// the water, and before the clouds in the sky over it (Resources/SkyCloud.shader), smoke, steam and the sword's light.
Shader "AscendantDao/CloudSea"
{
    Properties { _White ("Cloud", Color) = (0.93, 0.96, 1.0, 1) }
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "Queue" = "Transparent+1" "RenderType" = "Transparent" "IgnoreProjector" = "True" }
        Pass
        {
            Name "CloudSea"
            Tags { "LightMode" = "UniversalForward" }
            Blend SrcAlpha OneMinusSrcAlpha
            ZWrite Off
            Cull Off
            HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment Frag
            #pragma multi_compile_fog
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/DeclareDepthTexture.hlsl"
            #include "LandTint.hlsl"
            CBUFFER_START(UnityPerMaterial)
                half4 _White;
            CBUFFER_END
            struct A { float4 v : POSITION; float2 skin : TEXCOORD0; };
            struct V { float4 cs : SV_POSITION; float3 ws : TEXCOORD0; float skin : TEXCOORD1; float fog : TEXCOORD2; };

            float Billow(float2 q)
            {
                float t = _Time.y; float a = SnowNoise(q * 0.0105 + t * 0.006), b = SnowNoise(q * 0.026 - t * 0.009), c = SnowNoise(q * 0.061 + t * 0.014);
                a = 1 - (1 - a) * (1 - a); // round above, creased below, as heaped cloud is
                return a * 0.55 + b * 0.3 + c * 0.15;
            }
            float Top(float2 q) { return (Billow(q) - 0.55) * 30; }

            V Vert(A i)
            {
                V o; o.ws = TransformObjectToWorld(i.v.xyz); o.skin = i.skin.x;
                o.ws.y += Top(o.ws.xz) + o.skin * 4.5; o.cs = TransformWorldToHClip(o.ws); o.fog = ComputeFogFactor(o.cs.z); return o;
            }
            half4 Frag(V i, bool front : SV_IsFrontFace) : SV_Target
            {
                float2 q = i.ws.xz; float cover = LandClouds(i.ws).y, away = distance(i.ws, _WorldSpaceCameraPos);
                const float e = 5; float h = Top(q); float3 n = normalize(float3((h - Top(q + float2(e, 0))) * 1.7, e, (h - Top(q + float2(0, e))) * 1.7));
                float wisp = SnowNoise(q * 0.13 + _Time.y * 0.03) * 0.6 + SnowNoise(q * 0.34 - _Time.y * 0.04) * 0.4, high = saturate(h / 30 + 0.55);
                float thick = lerp(1, smoothstep(0.42, 0.78, high * 0.62 + wisp * 0.45 - i.skin * 0.07), saturate(i.skin));
                float2 uv = GetNormalizedScreenSpaceUV(i.cs); float behind = LinearEyeDepth(SampleSceneDepth(uv), _ZBufferParams) - i.cs.w;
                float3 under = _WorldSpaceCameraPos + (i.ws - _WorldSpaceCameraPos) * ((behind + i.cs.w) / i.cs.w); float deep = abs(i.ws.y - under.y); // how thick it lies over the ground there
                float shore = saturate(deep / 9 - (1 - wisp) * 0.45);
                float alpha = smoothstep(0.02, 0.4, cover) * thick * saturate(behind / 11) * shore * smoothstep(3, 22, away);
                clip(alpha - 0.004);
                Light sun = GetMainLight(); if (!front) n = -n;
                float wrap = saturate(dot(n, sun.direction) * 0.6 + 0.4), edge = pow(1 - saturate(abs(dot(n, GetWorldSpaceNormalizeViewDir(i.ws)))), 3) * 0.25;
                float3 c = lerp(half3(0.33, 0.40, 0.53), _White.rgb * 0.84, smoothstep(0.22, 0.88, high + (wisp - 0.5) * 0.35));
                c *= sun.color * (wrap * 0.8 + edge) + SampleSH(n) * 0.75;
                return half4(MixFog(c, i.fog), alpha);
            }
            ENDHLSL
        }
    }
}
