using System;
using System.Collections.Generic;
using System.IO;
using UnityEngine;
using UnityEngine.Rendering;

namespace RPGArcano
{
    /// <summary>Carrega o mundo exportado da versão web (StreamingAssets/RPGArcano/mundo): cenário (.glb),
    /// grade de alturas, vegetação instanciada (desenhada por GPU instancing em blocos com culling), colisão do chão
    /// (MeshCollider da grade) e obstáculos (cápsulas). Os dados vêm no sistema do glTF; aqui tudo é convertido
    /// para o Unity espelhando X (x → -x).</summary>
    public class Mundo : MonoBehaviour
    {
        public Dictionary<string, object> info;
        public float[] alturas;
        public int amostras = 561;
        public Vector2 origem = new Vector2(-280, -280); // no sistema do glTF
        public float limiteRaio = 170;
        public readonly List<Vector3> colisores = new List<Vector3>(); // x, z (Unity), raio
        public GlbModelo cenario;

        static string Base => Path.Combine(Materiais.Pasta, "mundo");

        /// <summary>Ponto do glTF (x, z) → Unity.</summary>
        public static Vector3 U(float x, float y, float z) => new Vector3(-x, y, z);

        public void Carregar()
        {
            Materiais.Iniciar();
            info = MiniJson.Ler(File.ReadAllText(Path.Combine(Base, "mundo.json"))) as Dictionary<string, object>;
            var h = MiniJson.Obj(info, "alturas");
            amostras = MiniJson.I(h, "amostras", 561);
            var o = MiniJson.Floats(MiniJson.Arr(h, "origem"));
            origem = new Vector2(o[0], o[1]);
            limiteRaio = MiniJson.F(info, "limite_raio", 170);
            var bytes = File.ReadAllBytes(Path.Combine(Base, MiniJson.S(h, "arquivo")));
            alturas = new float[bytes.Length / 4];
            Buffer.BlockCopy(bytes, 0, alturas, 0, bytes.Length);

            cenario = Glb.Carregar(File.ReadAllBytes(Path.Combine(Base, "mundo.glb")), "Cenario", (g, cv) => Materiais.DeGlb(g, cv, false));
            cenario.raiz.transform.SetParent(transform, false);
            Sombras(cenario.raiz);
            Vegetacao();
            Colisao();
        }

        /// <summary>Altura do chão caminhável em coordenadas do Unity (interpolação bilinear da grade de 1 m).</summary>
        public float Altura(float x, float z)
        {
            float gx = Mathf.Clamp(-x - origem.x, 0, amostras - 1.001f);
            float gz = Mathf.Clamp(z - origem.y, 0, amostras - 1.001f);
            int i = (int)gx, j = (int)gz;
            float fx = gx - i, fz = gz - j;
            float a = alturas[j * amostras + i], b = alturas[j * amostras + i + 1];
            float c = alturas[(j + 1) * amostras + i], d = alturas[(j + 1) * amostras + i + 1];
            return Mathf.Lerp(Mathf.Lerp(a, b, fx), Mathf.Lerp(c, d, fx), fz);
        }

        void Sombras(GameObject raiz)
        {
            // chão, montanhas e água só recebem sombra (economiza o mapa de sombra)
            foreach (var r in raiz.GetComponentsInChildren<MeshRenderer>())
            {
                string n = r.name.ToLowerInvariant();
                if (n.StartsWith("terreno") || n.StartsWith("montanhas") || n.StartsWith("lago"))
                    r.shadowCastingMode = ShadowCastingMode.Off;
                foreach (var m in r.sharedMaterials)
                    if (m != null && m.renderQueue >= (int)RenderQueue.Transparent) r.shadowCastingMode = ShadowCastingMode.Off;
            }
        }

        // ------------------------------------------------------------------ vegetação
        class Bloco
        {
            public Bounds limites;
            public readonly List<Matrix4x4[]> matrizes = new List<Matrix4x4[]>();
            public readonly List<MaterialPropertyBlock> props = new List<MaterialPropertyBlock>();
            public readonly List<int> qtds = new List<int>();
        }

        class TipoVeg
        {
            public string nome;
            public Mesh malha;
            public Material[] mats;
            public bool sombra;
            public float distancia;
            public readonly List<Bloco> blocos = new List<Bloco>();
        }

        readonly List<TipoVeg> _veg = new List<TipoVeg>();
        readonly Plane[] _planos = new Plane[6];
        public bool mostrarGrama = true;

        void Vegetacao()
        {
            const float TAM_BLOCO = 32f;
            foreach (var t in MiniJson.Arr(MiniJson.Obj(info, "vegetacao"), "tipos"))
            {
                string nome = MiniJson.S(t, "nome");
                var mod = Glb.Carregar(File.ReadAllBytes(Path.Combine(Base, "vegetacao", nome + ".glb")), nome, (g, cv) =>
                {
                    var m = Materiais.DeGlb(g, cv, false);
                    if (m.shader == Materiais.Toon) m.SetFloat("_UsarCorInstancia", 1);
                    m.enableInstancing = true;
                    return m;
                });
                var mr = mod.raiz.GetComponentInChildren<MeshRenderer>();
                var tipo = new TipoVeg
                {
                    nome = nome,
                    malha = mr.GetComponent<MeshFilter>().sharedMesh,
                    mats = mr.sharedMaterials,
                    sombra = MiniJson.B(t, "sombra"),
                    distancia = nome == "grama" || nome == "flores" ? 70f : 1000f,
                };
                // a malha base pode ter uma transformação no nó; ela entra em cada instância
                var noBase = mr.transform.localToWorldMatrix;
                Destroy(mod.raiz);

                var d = File.ReadAllBytes(Path.Combine(Base, "vegetacao", nome + ".inst"));
                var f = new float[d.Length / 4];
                Buffer.BlockCopy(d, 0, f, 0, d.Length);
                int n = f.Length / 19;
                var porBloco = new Dictionary<(int, int), List<(Matrix4x4, Vector4)>>();
                for (int k = 0; k < n; k++)
                {
                    var m = Glb.Matriz(f, k * 19) * noBase;
                    Vector3 p = m.GetColumn(3);
                    var chave = (Mathf.FloorToInt(p.x / TAM_BLOCO), Mathf.FloorToInt(p.z / TAM_BLOCO));
                    if (!porBloco.TryGetValue(chave, out var l)) porBloco[chave] = l = new List<(Matrix4x4, Vector4)>();
                    l.Add((m, new Vector4(f[k * 19 + 16], f[k * 19 + 17], f[k * 19 + 18], 1)));
                }
                float raioMalha = tipo.malha.bounds.extents.magnitude;
                foreach (var kv in porBloco)
                {
                    var b = new Bloco();
                    var min = Vector3.positiveInfinity;
                    var max = Vector3.negativeInfinity;
                    for (int ini = 0; ini < kv.Value.Count; ini += 1023)
                    {
                        int q = Mathf.Min(1023, kv.Value.Count - ini);
                        var ms = new Matrix4x4[q];
                        var cs = new Vector4[q];
                        for (int k = 0; k < q; k++)
                        {
                            ms[k] = kv.Value[ini + k].Item1;
                            cs[k] = kv.Value[ini + k].Item2;
                            Vector3 p = ms[k].GetColumn(3);
                            float e = raioMalha * ms[k].lossyScale.magnitude;
                            min = Vector3.Min(min, p - Vector3.one * e);
                            max = Vector3.Max(max, p + Vector3.one * e);
                        }
                        var mpb = new MaterialPropertyBlock();
                        mpb.SetVectorArray("_CorInstancia", cs);
                        b.matrizes.Add(ms);
                        b.props.Add(mpb);
                        b.qtds.Add(q);
                    }
                    b.limites = new Bounds((min + max) * 0.5f, max - min);
                    tipo.blocos.Add(b);
                }
                _veg.Add(tipo);
            }
        }

        void LateUpdate()
        {
            var cam = Camera.main;
            if (cam == null || _veg.Count == 0) return;
            GeometryUtility.CalculateFrustumPlanes(cam, _planos);
            var pc = cam.transform.position;
            foreach (var t in _veg)
            {
                if (!mostrarGrama && t.distancia < 100) continue;
                var sombra = t.sombra ? ShadowCastingMode.On : ShadowCastingMode.Off;
                foreach (var b in t.blocos)
                {
                    if (b.limites.SqrDistance(pc) > t.distancia * t.distancia) continue;
                    // blocos fora da câmera ainda projetam sombra se a vegetação faz sombra
                    bool visivel = GeometryUtility.TestPlanesAABB(_planos, b.limites);
                    if (!visivel && (!t.sombra || b.limites.SqrDistance(pc) > 60 * 60)) continue;
                    for (int s = 0; s < t.mats.Length; s++)
                        for (int k = 0; k < b.matrizes.Count; k++)
                            Graphics.DrawMeshInstanced(t.malha, s, t.mats[s], b.matrizes[k], b.qtds[k], b.props[k],
                                visivel ? sombra : ShadowCastingMode.ShadowsOnly, true, 0, null, LightProbeUsage.BlendProbes);
                }
            }
        }

        // ------------------------------------------------------------------ colisão
        void Colisao()
        {
            var corpo = new GameObject("Colisao");
            corpo.transform.SetParent(transform, false);
            // grade de alturas → malha de colisão (1 m entre vértices)
            int n = amostras;
            var v = new Vector3[n * n];
            for (int j = 0; j < n; j++)
                for (int i = 0; i < n; i++)
                    v[j * n + i] = U(origem.x + i, alturas[j * n + i], origem.y + j);
            var tri = new int[(n - 1) * (n - 1) * 6];
            int t = 0;
            for (int j = 0; j < n - 1; j++)
                for (int i = 0; i < n - 1; i++)
                {
                    int a = j * n + i, b = a + 1, c = a + n, d = c + 1;
                    // X espelhado: esta ordem deixa a face voltada para cima no Unity
                    tri[t++] = a; tri[t++] = b; tri[t++] = c;
                    tri[t++] = b; tri[t++] = d; tri[t++] = c;
                }
            var malha = new Mesh { name = "chao_colisao", indexFormat = IndexFormat.UInt32 };
            malha.vertices = v;
            malha.triangles = tri;
            malha.RecalculateNormals();
            malha.RecalculateBounds();
            var mc = corpo.AddComponent<MeshCollider>();
            mc.sharedMesh = malha;
            foreach (var c in MiniJson.Arr(info, "colisores"))
            {
                float x = -MiniJson.F(c, "x"), z = MiniJson.F(c, "z"), r = MiniJson.F(c, "r");
                colisores.Add(new Vector3(x, z, r));
                var go = new GameObject("obstaculo");
                go.transform.SetParent(corpo.transform, false);
                go.transform.position = new Vector3(x, Altura(x, z), z);
                var cap = go.AddComponent<CapsuleCollider>();
                cap.radius = r;
                cap.height = 30 + 2 * r;
            }
        }
    }
}
