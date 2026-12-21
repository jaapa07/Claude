// RPG Arcano — céu estilizado: degradê do horizonte ao zênite, brilho e disco do sol, chão azulado.
Shader "RPGArcano/Ceu"
{
    Properties
    {
        _Zenite ("Zênite", Color) = (0.30, 0.55, 0.92, 1)
        _Horizonte ("Horizonte", Color) = (0.76, 0.86, 0.94, 1)
        _Chao ("Abaixo do horizonte", Color) = (0.55, 0.66, 0.74, 1)
        _CorSol ("Cor do sol", Color) = (1, 0.95, 0.84, 1)
        _DirSol ("Direção do sol", Vector) = (-0.617, 0.669, 0.411, 0)
    }
    SubShader
    {
        Tags { "Queue" = "Background" "RenderType" = "Background" "PreviewType" = "Skybox" "RenderPipeline" = "UniversalPipeline" }
        Cull Off ZWrite Off
        Pass
        {
            HLSLPROGRAM
            #pragma vertex vert
            #pragma fragment frag
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            CBUFFER_START(UnityPerMaterial)
                float4 _Zenite, _Horizonte, _Chao, _CorSol, _DirSol;
            CBUFFER_END
            struct Entrada { float4 posOS : POSITION; };
            struct Saida { float4 posCS : SV_POSITION; float3 dir : TEXCOORD0; };
            Saida vert(Entrada e)
            {
                Saida s;
                s.posCS = TransformObjectToHClip(e.posOS.xyz);
                s.dir = e.posOS.xyz;
                return s;
            }
            half4 frag(Saida s) : SV_Target
            {
                float3 d = normalize(s.dir);
                float y = d.y;
                float3 c = y > 0 ? lerp(_Horizonte.rgb, _Zenite.rgb, pow(saturate(y), 0.55)) : lerp(_Horizonte.rgb, _Chao.rgb, saturate(-y * 4));
                float sd = saturate(dot(d, normalize(_DirSol.xyz)));
                c += _CorSol.rgb * (pow(sd, 8) * 0.25 + pow(sd, 90) * 0.6 + smoothstep(0.9993, 0.9996, sd) * 3.0);
                return half4(c, 1);
            }
            ENDHLSL
        }
    }
}
