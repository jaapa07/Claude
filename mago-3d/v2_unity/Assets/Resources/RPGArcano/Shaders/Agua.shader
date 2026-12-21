// RPG Arcano — água estilizada (lago, fonte): azul mágico, ondulação por mapa normal rolando em coordenadas
// de mundo, fresnel entre cor funda e rasa, reflexo do sol e transparência.
Shader "RPGArcano/Agua"
{
    Properties
    {
        _CorRasa ("Cor rasa", Color) = (0.25, 0.70, 0.95, 1)
        _CorFunda ("Cor funda", Color) = (0.06, 0.38, 0.80, 1)
        _Brilho ("Brilho próprio", Color) = (0.10, 0.45, 0.90, 1)
        [NoScaleOffset] _Ondas ("Ondas (normal)", 2D) = "bump" {}
        _Escala ("Escala das ondas", Float) = 0.25
        _Velocidade ("Velocidade", Float) = 0.04
        _Opacidade ("Opacidade", Range(0,1)) = 0.86
    }
    SubShader
    {
        Tags { "RenderType" = "Transparent" "Queue" = "Transparent-10" "RenderPipeline" = "UniversalPipeline" }
        Pass
        {
            Name "Agua"
            Tags { "LightMode" = "UniversalForward" }
            Blend SrcAlpha OneMinusSrcAlpha
            ZWrite Off
            Cull Off

            HLSLPROGRAM
            #pragma vertex vert
            #pragma fragment frag
            #pragma multi_compile _ _MAIN_LIGHT_SHADOWS _MAIN_LIGHT_SHADOWS_CASCADE
            #pragma multi_compile_fog
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"

            CBUFFER_START(UnityPerMaterial)
                float4 _CorRasa, _CorFunda, _Brilho;
                float _Escala, _Velocidade, _Opacidade;
            CBUFFER_END
            TEXTURE2D(_Ondas); SAMPLER(sampler_Ondas);

            struct Entrada { float4 posOS : POSITION; float3 normalOS : NORMAL; };
            struct Saida { float4 posCS : SV_POSITION; float3 posWS : TEXCOORD0; float3 normalWS : TEXCOORD1; float neblina : TEXCOORD2; };

            Saida vert(Entrada e)
            {
                Saida s;
                VertexPositionInputs p = GetVertexPositionInputs(e.posOS.xyz);
                s.posCS = p.positionCS;
                s.posWS = p.positionWS;
                s.normalWS = TransformObjectToWorldNormal(e.normalOS);
                s.neblina = ComputeFogFactor(p.positionCS.z);
                return s;
            }

            half4 frag(Saida s, bool frente : SV_IsFrontFace) : SV_Target
            {
                float t = _Time.y * _Velocidade;
                float2 uv = s.posWS.xz * _Escala;
                float3 n1 = UnpackNormal(SAMPLE_TEXTURE2D(_Ondas, sampler_Ondas, uv + float2(t, t * 0.6)));
                float3 n2 = UnpackNormal(SAMPLE_TEXTURE2D(_Ondas, sampler_Ondas, uv * 1.7 - float2(t * 0.8, -t * 0.3)));
                float3 nt = normalize(float3((n1.xy + n2.xy) * 0.6, 1));
                float3 n = normalize(s.normalWS) * (frente ? 1 : -1);
                // superfície quase sempre horizontal: perturba a normal no plano XZ
                n = normalize(n + float3(nt.x, 0, nt.y));
                float3 v = GetWorldSpaceNormalizeViewDir(s.posWS);
                float fres = pow(1.0 - saturate(dot(n, v)), 2.0);
                Light sol = GetMainLight(TransformWorldToShadowCoord(s.posWS));
                float3 h = normalize(sol.direction + v);
                float spec = pow(saturate(dot(n, h)), 180.0) * 3.0 * sol.shadowAttenuation;
                float3 amb = SampleSH(float3(0, 1, 0));
                float3 cor = lerp(_CorFunda.rgb, _CorRasa.rgb, fres) * (amb * 0.8 + sol.color * (0.35 + 0.65 * sol.shadowAttenuation) * 0.7)
                           + _Brilho.rgb * 0.35 + spec * sol.color;
                float a = lerp(_Opacidade, 1.0, fres * 0.5);
                return half4(MixFog(cor, s.neblina), a);
            }
            ENDHLSL
        }
    }
}
