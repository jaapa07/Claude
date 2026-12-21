// RPG Arcano — sombreamento toon para URP.
// Luz principal em faixas com borda suave (mesma fórmula das versões web/Godot), sombras em cascata,
// SSAO do URP, luz ambiente (harmônicos esféricos), luzes extras das magias, rim de luz, mapa normal,
// cor de vértice, cor por instância (vegetação), realce de dano e contorno por casca invertida (passe extra).
Shader "RPGArcano/Toon"
{
    Properties
    {
        _Cor ("Cor", Color) = (1,1,1,1)
        _Textura ("Textura", 2D) = "white" {}
        _UsarTextura ("Usar textura", Float) = 0
        [NoScaleOffset] _MapaNormal ("Mapa normal", 2D) = "bump" {}
        _UsarNormal ("Usar mapa normal", Float) = 0
        _ForcaNormal ("Força do mapa normal", Float) = 1
        _UsarCorVertice ("Usar cor de vértice", Float) = 0
        _UsarCorInstancia ("Usar cor por instância", Float) = 0
        [HDR] _Emissao ("Emissão", Color) = (0,0,0,0)
        [HDR] _Realce ("Realce (dano/acerto)", Color) = (0,0,0,0)
        _Faixas ("Faixas de luz", Range(2,6)) = 4
        _SombraMinima ("Sombra mínima", Range(0,1)) = 0.12
        _ForcaRim ("Rim", Range(0,1)) = 0.3
        _Corte ("Recorte alfa (0 = desligado)", Range(0,1)) = 0
        _Alfa ("Opacidade", Range(0,1)) = 1
        _Contorno ("Espessura do contorno (m)", Float) = 0
        _CorContorno ("Cor do contorno", Color) = (0.08,0.06,0.12,1)
        [Enum(UnityEngine.Rendering.CullMode)] _Cull ("Cull", Float) = 2
        [HideInInspector] _SrcBlend ("", Float) = 1
        [HideInInspector] _DstBlend ("", Float) = 0
        [HideInInspector] _ZWrite ("", Float) = 1
    }

    SubShader
    {
        Tags { "RenderType" = "Opaque" "RenderPipeline" = "UniversalPipeline" "Queue" = "Geometry" }

        HLSLINCLUDE
        #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"

        CBUFFER_START(UnityPerMaterial)
            float4 _Cor;
            float4 _Textura_ST;
            float _UsarTextura;
            float _UsarNormal;
            float _ForcaNormal;
            float _UsarCorVertice;
            float _UsarCorInstancia;
            float4 _Emissao;
            float4 _Realce;
            float _Faixas;
            float _SombraMinima;
            float _ForcaRim;
            float _Corte;
            float _Alfa;
            float _Contorno;
            float4 _CorContorno;
        CBUFFER_END

        TEXTURE2D(_Textura);    SAMPLER(sampler_Textura);
        TEXTURE2D(_MapaNormal); SAMPLER(sampler_MapaNormal);

        UNITY_INSTANCING_BUFFER_START(PropsInstancia)
            UNITY_DEFINE_INSTANCED_PROP(float4, _CorInstancia)
        UNITY_INSTANCING_BUFFER_END(PropsInstancia)

        float4 CorBase(float2 uv, float4 corVertice)
        {
            float4 b = _Cor;
            if (_UsarTextura > 0.5) b *= SAMPLE_TEXTURE2D(_Textura, sampler_Textura, uv);
            if (_UsarCorVertice > 0.5) b.rgb *= corVertice.rgb;
            if (_UsarCorInstancia > 0.5) b.rgb *= UNITY_ACCESS_INSTANCED_PROP(PropsInstancia, _CorInstancia).rgb;
            return b;
        }
        ENDHLSL

        // ------------------------------------------------------------ cor
        Pass
        {
            Name "ToonForward"
            Tags { "LightMode" = "UniversalForward" }
            Cull [_Cull]
            Blend [_SrcBlend] [_DstBlend]
            ZWrite [_ZWrite]

            HLSLPROGRAM
            #pragma target 3.0
            #pragma vertex vert
            #pragma fragment frag
            #pragma multi_compile _ _MAIN_LIGHT_SHADOWS _MAIN_LIGHT_SHADOWS_CASCADE
            #pragma multi_compile_fragment _ _SHADOWS_SOFT
            #pragma multi_compile _ _ADDITIONAL_LIGHTS_VERTEX _ADDITIONAL_LIGHTS
            #pragma multi_compile _ _FORWARD_PLUS _CLUSTER_LIGHT_LOOP
            #pragma multi_compile_fragment _ _SCREEN_SPACE_OCCLUSION
            #pragma multi_compile_fog
            #pragma multi_compile_instancing

            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"

            struct Entrada
            {
                float4 posOS : POSITION;
                float3 normalOS : NORMAL;
                float4 tangenteOS : TANGENT;
                float2 uv : TEXCOORD0;
                float4 cor : COLOR;
                UNITY_VERTEX_INPUT_INSTANCE_ID
            };

            struct Saida
            {
                float4 posCS : SV_POSITION;
                float2 uv : TEXCOORD0;
                float3 posWS : TEXCOORD1;
                float3 normalWS : TEXCOORD2;
                float4 tangenteWS : TEXCOORD3;
                float4 cor : COLOR;
                float neblina : TEXCOORD4;
                UNITY_VERTEX_INPUT_INSTANCE_ID
            };

            Saida vert(Entrada e)
            {
                Saida s = (Saida)0;
                UNITY_SETUP_INSTANCE_ID(e);
                UNITY_TRANSFER_INSTANCE_ID(e, s);
                VertexPositionInputs p = GetVertexPositionInputs(e.posOS.xyz);
                VertexNormalInputs n = GetVertexNormalInputs(e.normalOS, e.tangenteOS);
                s.posCS = p.positionCS;
                s.posWS = p.positionWS;
                s.normalWS = n.normalWS;
                s.tangenteWS = float4(n.tangentWS, e.tangenteOS.w * GetOddNegativeScale());
                s.uv = e.uv * _Textura_ST.xy + _Textura_ST.zw;
                s.cor = e.cor;
                s.neblina = ComputeFogFactor(p.positionCS.z);
                return s;
            }

            float Degrau(float luz)
            {
                float b = luz * _Faixas;
                float d = (floor(b) + smoothstep(0.45, 0.55, frac(b))) / _Faixas;
                return lerp(_SombraMinima, 1.0, d);
            }

            half4 frag(Saida s, bool frente : SV_IsFrontFace) : SV_Target
            {
                UNITY_SETUP_INSTANCE_ID(s);
                float4 base = CorBase(s.uv, s.cor);
                if (_Corte > 0) clip(base.a - _Corte);

                float3 n = normalize(s.normalWS);
                if (_UsarNormal > 0.5)
                {
                    float3 nt = UnpackNormalScale(SAMPLE_TEXTURE2D(_MapaNormal, sampler_MapaNormal, s.uv), _ForcaNormal);
                    float3 t = normalize(s.tangenteWS.xyz);
                    float3 b = cross(n, t) * s.tangenteWS.w;
                    n = normalize(mul(nt, float3x3(t, b, n)));
                }
                n = frente ? n : -n;
                float3 v = GetWorldSpaceNormalizeViewDir(s.posWS);

                float4 coordSombra = TransformWorldToShadowCoord(s.posWS);
                Light sol = GetMainLight(coordSombra);
                float luz = saturate(dot(n, sol.direction)) * sol.shadowAttenuation * sol.distanceAttenuation;
                float3 direta = Degrau(luz) * sol.color;
                float3 ambiente = SampleSH(n);

                float2 uvTela = GetNormalizedScreenSpaceUV(s.posCS);
                #if defined(_SCREEN_SPACE_OCCLUSION)
                    AmbientOcclusionFactor ao = GetScreenSpaceAmbientOcclusion(uvTela);
                    ambiente *= ao.indirectAmbientOcclusion;
                    direta *= ao.directAmbientOcclusion;
                #endif

                float3 extras = 0;
                #if defined(_ADDITIONAL_LIGHTS)
                    InputData inputData = (InputData)0;
                    inputData.positionWS = s.posWS;
                    inputData.normalizedScreenSpaceUV = uvTela;
                    uint qtd = GetAdditionalLightsCount();
                    LIGHT_LOOP_BEGIN(qtd)
                        Light l = GetAdditionalLight(lightIndex, s.posWS);
                        extras += l.color * l.distanceAttenuation * saturate(dot(n, l.direction) * 0.8 + 0.2);
                    LIGHT_LOOP_END
                #endif

                float fres = pow(1.0 - saturate(dot(n, v)), 3.0);
                float3 emissao = _Emissao.rgb + _Realce.rgb + float3(1.0, 0.95, 0.85) * fres * _ForcaRim * base.rgb * 0.6;
                float3 cor = base.rgb * (direta + ambiente + extras) + emissao;
                cor = MixFog(cor, s.neblina);
                return half4(cor, base.a * _Alfa);
            }
            ENDHLSL
        }

        // ------------------------------------------------------------ contorno (casca invertida)
        Pass
        {
            Name "Contorno"
            Tags { "LightMode" = "SRPDefaultUnlit" }
            Cull Front
            ZWrite On

            HLSLPROGRAM
            #pragma vertex vert
            #pragma fragment frag
            #pragma multi_compile_fog
            #pragma multi_compile_instancing

            struct Entrada { float4 posOS : POSITION; float3 normalOS : NORMAL; UNITY_VERTEX_INPUT_INSTANCE_ID };
            struct Saida { float4 posCS : SV_POSITION; float neblina : TEXCOORD0; };

            Saida vert(Entrada e)
            {
                Saida s = (Saida)0;
                UNITY_SETUP_INSTANCE_ID(e);
                if (_Contorno <= 0) { s.posCS = float4(0, 0, 0, 1); return s; } // triângulo degenerado: nada é desenhado
                s.posCS = TransformObjectToHClip(e.posOS.xyz + normalize(e.normalOS) * _Contorno);
                s.neblina = ComputeFogFactor(s.posCS.z);
                return s;
            }

            half4 frag(Saida s) : SV_Target
            {
                return half4(MixFog(_CorContorno.rgb, s.neblina), 1);
            }
            ENDHLSL
        }

        // ------------------------------------------------------------ sombra
        Pass
        {
            Name "ShadowCaster"
            Tags { "LightMode" = "ShadowCaster" }
            ZWrite On
            ZTest LEqual
            ColorMask 0
            Cull [_Cull]

            HLSLPROGRAM
            #pragma vertex vert
            #pragma fragment frag
            #pragma multi_compile_instancing
            #pragma multi_compile_vertex _ _CASTING_PUNCTUAL_LIGHT_SHADOW
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"

            float3 _LightDirection;
            float3 _LightPosition;

            struct Entrada { float4 posOS : POSITION; float3 normalOS : NORMAL; float2 uv : TEXCOORD0; UNITY_VERTEX_INPUT_INSTANCE_ID };
            struct Saida { float4 posCS : SV_POSITION; float2 uv : TEXCOORD0; };

            Saida vert(Entrada e)
            {
                Saida s;
                UNITY_SETUP_INSTANCE_ID(e);
                float3 p = TransformObjectToWorld(e.posOS.xyz);
                float3 n = TransformObjectToWorldNormal(e.normalOS);
                #if defined(_CASTING_PUNCTUAL_LIGHT_SHADOW)
                    float3 dir = normalize(_LightPosition - p);
                #else
                    float3 dir = _LightDirection;
                #endif
                s.posCS = TransformWorldToHClip(ApplyShadowBias(p, n, dir));
                #if UNITY_REVERSED_Z
                    s.posCS.z = min(s.posCS.z, UNITY_NEAR_CLIP_VALUE);
                #else
                    s.posCS.z = max(s.posCS.z, UNITY_NEAR_CLIP_VALUE);
                #endif
                s.uv = e.uv * _Textura_ST.xy + _Textura_ST.zw;
                return s;
            }

            half4 frag(Saida s) : SV_Target
            {
                if (_Corte > 0) clip(CorBase(s.uv, 1).a - _Corte);
                return 0;
            }
            ENDHLSL
        }

        // ------------------------------------------------------------ profundidade (pré-passe, SSAO)
        Pass
        {
            Name "DepthOnly"
            Tags { "LightMode" = "DepthOnly" }
            ZWrite On
            ColorMask R
            Cull [_Cull]

            HLSLPROGRAM
            #pragma vertex vert
            #pragma fragment frag
            #pragma multi_compile_instancing

            struct Entrada { float4 posOS : POSITION; float2 uv : TEXCOORD0; UNITY_VERTEX_INPUT_INSTANCE_ID };
            struct Saida { float4 posCS : SV_POSITION; float2 uv : TEXCOORD0; };

            Saida vert(Entrada e)
            {
                Saida s;
                UNITY_SETUP_INSTANCE_ID(e);
                s.posCS = TransformObjectToHClip(e.posOS.xyz);
                s.uv = e.uv * _Textura_ST.xy + _Textura_ST.zw;
                return s;
            }

            half frag(Saida s) : SV_Target
            {
                if (_Corte > 0) clip(CorBase(s.uv, 1).a - _Corte);
                return s.posCS.z;
            }
            ENDHLSL
        }

        Pass
        {
            Name "DepthNormals"
            Tags { "LightMode" = "DepthNormals" }
            ZWrite On
            Cull [_Cull]

            HLSLPROGRAM
            #pragma vertex vert
            #pragma fragment frag
            #pragma multi_compile_instancing

            struct Entrada { float4 posOS : POSITION; float3 normalOS : NORMAL; float2 uv : TEXCOORD0; UNITY_VERTEX_INPUT_INSTANCE_ID };
            struct Saida { float4 posCS : SV_POSITION; float3 normalWS : TEXCOORD0; float2 uv : TEXCOORD1; };

            Saida vert(Entrada e)
            {
                Saida s;
                UNITY_SETUP_INSTANCE_ID(e);
                s.posCS = TransformObjectToHClip(e.posOS.xyz);
                s.normalWS = TransformObjectToWorldNormal(e.normalOS);
                s.uv = e.uv * _Textura_ST.xy + _Textura_ST.zw;
                return s;
            }

            half4 frag(Saida s, bool frente : SV_IsFrontFace) : SV_Target
            {
                if (_Corte > 0) clip(CorBase(s.uv, 1).a - _Corte);
                float3 n = normalize(s.normalWS);
                return half4(frente ? n : -n, 0);
            }
            ENDHLSL
        }
    }
    FallBack Off
}
