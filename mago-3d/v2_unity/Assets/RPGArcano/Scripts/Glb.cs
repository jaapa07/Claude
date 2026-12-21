using System;
using System.Collections.Generic;
using System.Text;
using UnityEngine;
using UnityEngine.Rendering;

namespace RPGArcano
{
    /// <summary>Material lido do glTF (já convertido para o espaço do Unity).</summary>
    public class GlbMaterial
    {
        public int indice;
        public string nome = "";
        public Color cor = Color.white;          // baseColorFactor (linear)
        public Texture2D textura;                 // baseColorTexture (sRGB)
        public Texture2D normal;                  // normalTexture (linear)
        public float forcaNormal = 1;
        public Color emissao = Color.black;       // emissiveFactor × KHR_materials_emissive_strength (linear)
        public bool transparente;                 // alphaMode BLEND
        public float corte;                       // alphaMode MASK → alphaCutoff (0 = sem recorte)
        public bool duplo;                        // doubleSided
        public bool unlit;                        // KHR_materials_unlit
        public float metal, rugosidade = 1;
        public Vector4 uvST = new Vector4(1, 1, 0, 0); // KHR_texture_transform convertido (escala xy, deslocamento zw)
    }

    /// <summary>Resultado de um carregamento: objeto raiz, malhas e materiais por índice do glTF.</summary>
    public class GlbModelo
    {
        public GameObject raiz;
        public Mesh[] malhas;
        public GlbMaterial[] materiais;
        public readonly Dictionary<Renderer, int[]> materiaisDoRenderer = new Dictionary<Renderer, int[]>();
    }

    /// <summary>Carregador de .glb (glTF 2.0 binário) sem dependências, feito para os arquivos exportados pela
    /// versão web (tools/exporter.js): triângulos, POSITION/NORMAL/TEXCOORD_0/COLOR_0 em float, índices uint16/uint32,
    /// nós com matrix ou TRS, imagens PNG/JPG embutidas, KHR_texture_transform, KHR_materials_emissive_strength e
    /// KHR_materials_unlit. Converte do sistema destro do glTF para o canhoto do Unity espelhando o eixo X
    /// (mesma convenção do glTFast): x → -x, quaternion (x, -y, -z, w), ordem dos triângulos invertida.</summary>
    public static class Glb
    {
        /// <param name="criarMaterial">Recebe o material glTF e se a malha tem cor de vértice; devolve o material Unity.</param>
        public static GlbModelo Carregar(byte[] dados, string nome, Func<GlbMaterial, bool, Material> criarMaterial)
        {
            if (dados.Length < 20 || BitConverter.ToUInt32(dados, 0) != 0x46546C67)
                throw new Exception(nome + ": não é um arquivo .glb");
            int tamJson = BitConverter.ToInt32(dados, 12);
            string texto = Encoding.UTF8.GetString(dados, 20, tamJson);
            var gltf = MiniJson.Ler(texto) as Dictionary<string, object>;
            int iniBin = 20 + tamJson + 8;
            var ctx = new Contexto { gltf = gltf, dados = dados, iniBin = iniBin, criarMaterial = criarMaterial };

            var mats = MiniJson.Arr(gltf, "materials") ?? new List<object>();
            var modelo = new GlbModelo { materiais = new GlbMaterial[mats.Count] };
            ctx.modelo = modelo;
            for (int i = 0; i < mats.Count; i++) modelo.materiais[i] = LerMaterial(ctx, mats[i], i);

            var meshes = MiniJson.Arr(gltf, "meshes") ?? new List<object>();
            modelo.malhas = new Mesh[meshes.Count];
            ctx.matsDaMalha = new int[meshes.Count][];
            ctx.corDaMalha = new bool[meshes.Count];
            for (int i = 0; i < meshes.Count; i++) modelo.malhas[i] = LerMalha(ctx, meshes[i], i);

            var raiz = new GameObject(nome);
            modelo.raiz = raiz;
            var nos = MiniJson.Arr(gltf, "nodes") ?? new List<object>();
            var cenas = MiniJson.Arr(gltf, "scenes");
            int cena = MiniJson.I(gltf, "scene", 0);
            List<object> raizes = cenas != null && cenas.Count > 0 ? MiniJson.Arr(cenas[Mathf.Max(0, cena)], "nodes") : null;
            if (raizes == null)
            {
                raizes = new List<object>();
                for (int i = 0; i < nos.Count; i++) raizes.Add((double)i);
            }
            foreach (var r in raizes) CriarNo(ctx, nos, (int)(double)r, raiz.transform);
            return modelo;
        }

        class Contexto
        {
            public Dictionary<string, object> gltf;
            public byte[] dados;
            public int iniBin;
            public Func<GlbMaterial, bool, Material> criarMaterial;
            public GlbModelo modelo;
            public int[][] matsDaMalha;
            public bool[] corDaMalha;
            public readonly Dictionary<(int, bool), Texture2D> texturas = new Dictionary<(int, bool), Texture2D>();
            public readonly Dictionary<(int, bool), Material> materiaisUnity = new Dictionary<(int, bool), Material>();
            public Material padrao;
        }

        // ------------------------------------------------------------------ materiais e texturas
        static GlbMaterial LerMaterial(Contexto ctx, object m, int indice)
        {
            var g = new GlbMaterial { indice = indice, nome = MiniJson.S(m, "name", "material_" + indice) };
            var pbr = MiniJson.Obj(m, "pbrMetallicRoughness");
            var bc = MiniJson.Floats(MiniJson.Arr(pbr, "baseColorFactor"));
            if (bc != null) g.cor = new Color(bc[0], bc[1], bc[2], bc[3]);
            g.metal = MiniJson.F(pbr, "metallicFactor", 1);
            g.rugosidade = MiniJson.F(pbr, "roughnessFactor", 1);
            var bt = MiniJson.Obj(pbr, "baseColorTexture");
            if (bt != null)
            {
                g.textura = Textura(ctx, MiniJson.I(bt, "index"), false);
                var tt = MiniJson.Obj(MiniJson.Obj(bt, "extensions"), "KHR_texture_transform");
                if (tt != null)
                {
                    var esc = MiniJson.Floats(MiniJson.Arr(tt, "scale")) ?? new float[] { 1, 1 };
                    var des = MiniJson.Floats(MiniJson.Arr(tt, "offset")) ?? new float[] { 0, 0 };
                    // o V do Unity é invertido (v' = 1 - v), então o deslocamento em V muda
                    g.uvST = new Vector4(esc[0], esc[1], des[0], 1 - esc[1] - des[1]);
                }
            }
            var nt = MiniJson.Obj(m, "normalTexture");
            if (nt != null)
            {
                g.normal = Textura(ctx, MiniJson.I(nt, "index"), true);
                g.forcaNormal = MiniJson.F(nt, "scale", 1);
            }
            var em = MiniJson.Floats(MiniJson.Arr(m, "emissiveFactor"));
            var ext = MiniJson.Obj(m, "extensions");
            float forcaEm = MiniJson.F(MiniJson.Obj(ext, "KHR_materials_emissive_strength"), "emissiveStrength", 1);
            if (em != null) g.emissao = new Color(em[0], em[1], em[2]) * forcaEm;
            g.unlit = MiniJson.Tem(ext, "KHR_materials_unlit");
            string modo = MiniJson.S(m, "alphaMode", "OPAQUE");
            g.transparente = modo == "BLEND";
            if (modo == "MASK") g.corte = MiniJson.F(m, "alphaCutoff", 0.5f);
            g.duplo = MiniJson.B(m, "doubleSided");
            return g;
        }

        static Texture2D Textura(Contexto ctx, int indiceTextura, bool linear)
        {
            if (indiceTextura < 0) return null;
            var texs = MiniJson.Arr(ctx.gltf, "textures");
            var t = texs[indiceTextura];
            int img = MiniJson.I(t, "source");
            if (img < 0) return null;
            if (ctx.texturas.TryGetValue((img, linear), out var pronta)) return pronta;
            var imagem = MiniJson.Arr(ctx.gltf, "images")[img];
            int bv = MiniJson.I(imagem, "bufferView");
            if (bv < 0) return null; // imagens externas não são usadas pelos exports
            var (ini, tam, _) = BufferView(ctx, bv);
            var bytes = new byte[tam];
            Buffer.BlockCopy(ctx.dados, ini, bytes, 0, tam);
            var tex = new Texture2D(2, 2, TextureFormat.RGBA32, true, linear) { name = MiniJson.S(imagem, "name", "img_" + img) };
            tex.LoadImage(bytes, false);
            tex.anisoLevel = 4;
            int sampler = MiniJson.I(t, "sampler");
            if (sampler >= 0)
            {
                var s = MiniJson.Arr(ctx.gltf, "samplers")[sampler];
                tex.wrapModeU = Embrulho(MiniJson.I(s, "wrapS", 10497));
                tex.wrapModeV = Embrulho(MiniJson.I(s, "wrapT", 10497));
                tex.filterMode = MiniJson.I(s, "magFilter", 9729) == 9728 ? FilterMode.Point : FilterMode.Trilinear;
            }
            else tex.wrapMode = TextureWrapMode.Repeat;
            tex.Apply(true, true); // gera mipmaps e libera a cópia na CPU
            ctx.texturas[(img, linear)] = tex;
            return tex;
        }

        static TextureWrapMode Embrulho(int gl) => gl == 33071 ? TextureWrapMode.Clamp : gl == 33648 ? TextureWrapMode.Mirror : TextureWrapMode.Repeat;

        static Material MaterialUnity(Contexto ctx, int indice, bool corVertice)
        {
            if (indice < 0)
            {
                if (ctx.padrao == null) ctx.padrao = ctx.criarMaterial(new GlbMaterial { nome = "padrao" }, corVertice);
                return ctx.padrao;
            }
            if (ctx.materiaisUnity.TryGetValue((indice, corVertice), out var m)) return m;
            m = ctx.criarMaterial(ctx.modelo.materiais[indice], corVertice);
            ctx.materiaisUnity[(indice, corVertice)] = m;
            return m;
        }

        // ------------------------------------------------------------------ malhas
        static (int ini, int tam, int passo) BufferView(Contexto ctx, int indice)
        {
            var bv = MiniJson.Arr(ctx.gltf, "bufferViews")[indice];
            return (ctx.iniBin + MiniJson.I(bv, "byteOffset", 0), MiniJson.I(bv, "byteLength", 0), MiniJson.I(bv, "byteStride", 0));
        }

        static int Componentes(string tipo) => tipo == "SCALAR" ? 1 : tipo == "VEC2" ? 2 : tipo == "VEC3" ? 3 : tipo == "VEC4" ? 4 : 16;

        /// <summary>Lê um accessor como floats (aceita float e inteiros normalizados).</summary>
        static float[] LerFloats(Contexto ctx, int acc, out int comps)
        {
            var a = MiniJson.Arr(ctx.gltf, "accessors")[acc];
            comps = Componentes(MiniJson.S(a, "type"));
            int n = MiniJson.I(a, "count", 0);
            int tipo = MiniJson.I(a, "componentType", 5126);
            bool norm = MiniJson.B(a, "normalized");
            var (ini, _, passo) = BufferView(ctx, MiniJson.I(a, "bufferView"));
            ini += MiniJson.I(a, "byteOffset", 0);
            int tamComp = tipo == 5126 || tipo == 5125 ? 4 : tipo == 5123 || tipo == 5122 ? 2 : 1;
            if (passo == 0) passo = tamComp * comps;
            var r = new float[n * comps];
            var d = ctx.dados;
            for (int i = 0; i < n; i++)
            {
                int o = ini + i * passo;
                for (int c = 0; c < comps; c++)
                {
                    int p = o + c * tamComp;
                    float v;
                    switch (tipo)
                    {
                        case 5126: v = BitConverter.ToSingle(d, p); break;
                        case 5123: v = BitConverter.ToUInt16(d, p); if (norm) v /= 65535f; break;
                        case 5121: v = d[p]; if (norm) v /= 255f; break;
                        case 5122: v = BitConverter.ToInt16(d, p); if (norm) v = Mathf.Max(v / 32767f, -1); break;
                        case 5120: v = (sbyte)d[p]; if (norm) v = Mathf.Max(v / 127f, -1); break;
                        default: v = BitConverter.ToUInt32(d, p); break;
                    }
                    r[i * comps + c] = v;
                }
            }
            return r;
        }

        static int[] LerIndices(Contexto ctx, int acc)
        {
            var a = MiniJson.Arr(ctx.gltf, "accessors")[acc];
            int n = MiniJson.I(a, "count", 0);
            int tipo = MiniJson.I(a, "componentType", 5125);
            var (ini, _, _) = BufferView(ctx, MiniJson.I(a, "bufferView"));
            ini += MiniJson.I(a, "byteOffset", 0);
            var r = new int[n];
            var d = ctx.dados;
            for (int i = 0; i < n; i++)
                r[i] = tipo == 5125 ? (int)BitConverter.ToUInt32(d, ini + i * 4) : tipo == 5123 ? BitConverter.ToUInt16(d, ini + i * 2) : d[ini + i];
            return r;
        }

        static Mesh LerMalha(Contexto ctx, object m, int indice)
        {
            var prims = MiniJson.Arr(m, "primitives");
            var pos = new List<Vector3>();
            var nor = new List<Vector3>();
            var uv = new List<Vector2>();
            var cor = new List<Color>();
            var subs = new List<int[]>();
            var mats = new List<int>();
            bool temCor = false, temNormal = true, precisaTangente = false;
            foreach (var p in prims)
            {
                if (MiniJson.I(p, "mode", 4) != 4) continue; // só triângulos
                var at = MiniJson.Obj(p, "attributes");
                int b = pos.Count;
                var P = LerFloats(ctx, MiniJson.I(at, "POSITION"), out _);
                int n = P.Length / 3;
                for (int i = 0; i < n; i++) pos.Add(new Vector3(-P[i * 3], P[i * 3 + 1], P[i * 3 + 2]));
                if (MiniJson.Tem(at, "NORMAL"))
                {
                    var N = LerFloats(ctx, MiniJson.I(at, "NORMAL"), out _);
                    for (int i = 0; i < n; i++) nor.Add(new Vector3(-N[i * 3], N[i * 3 + 1], N[i * 3 + 2]));
                }
                else { temNormal = false; for (int i = 0; i < n; i++) nor.Add(Vector3.up); }
                if (MiniJson.Tem(at, "TEXCOORD_0"))
                {
                    var T = LerFloats(ctx, MiniJson.I(at, "TEXCOORD_0"), out _);
                    for (int i = 0; i < n; i++) uv.Add(new Vector2(T[i * 2], 1 - T[i * 2 + 1]));
                }
                else for (int i = 0; i < n; i++) uv.Add(Vector2.zero);
                if (MiniJson.Tem(at, "COLOR_0"))
                {
                    temCor = true;
                    while (cor.Count < b) cor.Add(Color.white);
                    var C = LerFloats(ctx, MiniJson.I(at, "COLOR_0"), out int cc);
                    for (int i = 0; i < n; i++) cor.Add(new Color(C[i * cc], C[i * cc + 1], C[i * cc + 2], cc == 4 ? C[i * cc + 3] : 1));
                }
                else if (temCor) for (int i = 0; i < n; i++) cor.Add(Color.white);
                int[] idx;
                if (MiniJson.Tem(p, "indices")) idx = LerIndices(ctx, MiniJson.I(p, "indices"));
                else { idx = new int[n]; for (int i = 0; i < n; i++) idx[i] = i; }
                // espelhar X inverte a orientação: troca o 2º e o 3º vértice de cada triângulo
                for (int i = 0; i + 2 < idx.Length; i += 3)
                {
                    int t = idx[i + 1];
                    idx[i + 1] = idx[i + 2] + b;
                    idx[i + 2] = t + b;
                    idx[i] += b;
                }
                subs.Add(idx);
                int mi = MiniJson.I(p, "material");
                mats.Add(mi);
                if (mi >= 0 && ctx.modelo.materiais[mi].normal != null) precisaTangente = true;
            }
            var mesh = new Mesh { name = MiniJson.S(m, "name", "malha_" + indice) };
            if (pos.Count > 65535) mesh.indexFormat = IndexFormat.UInt32;
            mesh.SetVertices(pos);
            mesh.SetNormals(nor);
            mesh.SetUVs(0, uv);
            if (temCor) { while (cor.Count < pos.Count) cor.Add(Color.white); mesh.SetColors(cor); }
            mesh.subMeshCount = subs.Count;
            for (int s = 0; s < subs.Count; s++) mesh.SetTriangles(subs[s], s, false);
            mesh.RecalculateBounds();
            if (!temNormal) mesh.RecalculateNormals();
            if (precisaTangente) mesh.RecalculateTangents();
            mesh.UploadMeshData(false); // mantém legível (colisão e instâncias)
            ctx.matsDaMalha[indice] = mats.ToArray();
            ctx.corDaMalha[indice] = temCor;
            return mesh;
        }

        // ------------------------------------------------------------------ nós
        /// <summary>Converte uma matriz 4×4 glTF (coluna a coluna) para o Unity: S·M·S com S = diag(-1, 1, 1, 1).</summary>
        public static Matrix4x4 Matriz(float[] a, int o = 0)
        {
            var m = new Matrix4x4();
            for (int c = 0; c < 4; c++)
                for (int r = 0; r < 4; r++)
                    m[r, c] = a[o + c * 4 + r];
            m.m01 = -m.m01; m.m02 = -m.m02; m.m03 = -m.m03;
            m.m10 = -m.m10; m.m20 = -m.m20; m.m30 = -m.m30;
            return m;
        }

        public static void AplicarMatriz(Transform t, Matrix4x4 m)
        {
            Vector3 cx = m.GetColumn(0), cy = m.GetColumn(1), cz = m.GetColumn(2);
            var esc = new Vector3(cx.magnitude, cy.magnitude, cz.magnitude);
            t.localPosition = m.GetColumn(3);
            if (esc.x > 1e-8f && esc.y > 1e-8f && esc.z > 1e-8f)
                t.localRotation = Quaternion.LookRotation(cz / esc.z, cy / esc.y);
            t.localScale = esc;
        }

        static void CriarNo(Contexto ctx, List<object> nos, int i, Transform pai)
        {
            var n = nos[i];
            var go = new GameObject(MiniJson.S(n, "name", "no_" + i));
            var t = go.transform;
            t.SetParent(pai, false);
            var mat = MiniJson.Floats(MiniJson.Arr(n, "matrix"));
            if (mat != null) AplicarMatriz(t, Matriz(mat));
            else
            {
                var tr = MiniJson.Floats(MiniJson.Arr(n, "translation"));
                var ro = MiniJson.Floats(MiniJson.Arr(n, "rotation"));
                var sc = MiniJson.Floats(MiniJson.Arr(n, "scale"));
                if (tr != null) t.localPosition = new Vector3(-tr[0], tr[1], tr[2]);
                if (ro != null) t.localRotation = new Quaternion(ro[0], -ro[1], -ro[2], ro[3]);
                if (sc != null) t.localScale = new Vector3(sc[0], sc[1], sc[2]);
            }
            int mi = MiniJson.I(n, "mesh");
            if (mi >= 0)
            {
                var mf = go.AddComponent<MeshFilter>();
                mf.sharedMesh = ctx.modelo.malhas[mi];
                var mr = go.AddComponent<MeshRenderer>();
                var idx = ctx.matsDaMalha[mi];
                var ms = new Material[idx.Length];
                for (int k = 0; k < idx.Length; k++) ms[k] = MaterialUnity(ctx, idx[k], ctx.corDaMalha[mi]);
                mr.sharedMaterials = ms;
                ctx.modelo.materiaisDoRenderer[mr] = idx;
            }
            var filhos = MiniJson.Arr(n, "children");
            if (filhos != null)
                foreach (var f in filhos) CriarNo(ctx, nos, (int)(double)f, t);
        }
    }
}
