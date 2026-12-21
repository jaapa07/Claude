// RPG Arcano — bolha do Escudo Arcano: borda fresnel, faixas hexagonais e varredura subindo (aditivo).
Shader "RPGArcano/Escudo"
{
    Properties
    {
        _Cor ("Cor", Color) = (0.71, 0.55, 1, 1)
        _Opacidade ("Opacidade", Range(0,1)) = 1
    }
    SubShader
    {
        Tags { "RenderType" = "Transparent" "Queue" = "Transparent+5" "RenderPipeline" = "UniversalPipeline" }
        Pass
        {
            Tags { "LightMode" = "UniversalForward" }
            Blend SrcAlpha One
            ZWrite Off
            Cull Off
            HLSLPROGRAM
            #pragma vertex vert
            #pragma fragment frag
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            CBUFFER_START(UnityPerMaterial)
                float4 _Cor; float _Opacidade;
            CBUFFER_END
            struct Entrada { float4 posOS : POSITION; float3 normalOS : NORMAL; };
            struct Saida { float4 posCS : SV_POSITION; float3 local : TEXCOORD0; float3 normalWS : TEXCOORD1; float3 posWS : TEXCOORD2; };
            Saida vert(Entrada e)
            {
                Saida s;
                s.posWS = TransformObjectToWorld(e.posOS.xyz);
                s.posCS = TransformWorldToHClip(s.posWS);
                s.normalWS = TransformObjectToWorldNormal(e.normalOS);
                s.local = e.posOS.xyz * 2.6; // esfera primitiva do Unity tem raio 0,5; a do Godot tinha 1,3
                return s;
            }
            float hex(float2 p)
            {
                p.x *= 1.1547;
                p.y += fmod(floor(abs(p.x)), 2.0) * 0.5;
                p = abs(frac(p) - 0.5);
                return abs(max(p.x * 1.5 + p.y, p.y * 2.0) - 1.0);
            }
            half4 frag(Saida s) : SV_Target
            {
                float3 v = GetWorldSpaceNormalizeViewDir(s.posWS);
                float f = pow(1.0 - abs(dot(normalize(s.normalWS), v)), 2.2);
                float2 uv = float2(atan2(s.local.z, s.local.x) * 1.6, s.local.y * 2.2 + _Time.y * 0.25);
                float h = smoothstep(0.12, 0.0, hex(uv * 2.0));
                float varre = smoothstep(0.85, 1.0, frac(s.local.y * 0.6 - _Time.y * 0.6));
                float3 c = _Cor.rgb * (1.1 + f * 2.2 + h);
                float a = saturate((f * 1.1 + h * (0.25 + f) * 0.6 + varre * 0.25 + 0.04) * _Opacidade);
                return half4(c, a);
            }
            ENDHLSL
        }
    }
}
